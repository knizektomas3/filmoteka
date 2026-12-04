/**
 * Hromadný import plakátů z TMDB pro záznamy bez posterUrl.
 *
 * Spuštění:
 *   node scripts/import_plakaty.mjs email@example.com heslo
 *   node scripts/import_plakaty.mjs email@example.com heslo --dry-run
 *
 * Strategie výběru:
 *   - Pokud TMDB vrátí 1 výsledek → použije se automaticky
 *   - Pokud vrátí více a rok 1. výsledku odpovídá záznamu → použije se 1. výsledek
 *   - Jinak → přeskočí a vypíše do sekce "NEJASNÉ" na konci
 */

import { createClient } from "@supabase/supabase-js";

const SUPABASE_URL = "https://lnyycutvsfgerjguidgz.supabase.co";
const SUPABASE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImxueXljdXR2c2ZnZXJqZ3VpZGd6Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzU5MDQ1MjUsImV4cCI6MjA5MTQ4MDUyNX0.blpeYBCRAijPVE_rTmAYyrxby2OZYGFq68Nf5MC--_w";
const TMDB_KEY = "50428f919db804f620bab3f90793e659";

const DRY_RUN = process.argv.includes("--dry-run");
const serviceKeyArg = process.argv.find(a => a.startsWith("--service-key="))?.slice("--service-key=".length)
  ?? (process.argv.indexOf("--service-key") !== -1 ? process.argv[process.argv.indexOf("--service-key") + 1] : null);
const args = process.argv.slice(2).filter(a => !a.startsWith("--") && a !== serviceKeyArg);
const EMAIL = args[0];
const PASSWORD = args[1];

if (!serviceKeyArg && (!EMAIL || !PASSWORD)) {
  console.error("Použití:");
  console.error("  node scripts/import_plakaty.mjs email heslo [--dry-run]");
  console.error("  node scripts/import_plakaty.mjs --service-key KLIC [--dry-run]");
  process.exit(1);
}

const ACTIVE_KEY = serviceKeyArg ?? SUPABASE_KEY;
const DELAY_MS = 270; // ~3.7 req/s, TMDB limit je 40/10s

const supabase = createClient(SUPABASE_URL, ACTIVE_KEY);
const delay = ms => new Promise(r => setTimeout(r, ms));

async function fetchAll(table) {
  let all = [];
  let from = 0;
  while (true) {
    const { data, error } = await supabase.from(table).select("*").range(from, from + 999);
    if (error) throw new Error(`${table}: ${error.message}`);
    all = [...all, ...data];
    if (data.length < 1000) break;
    from += 1000;
  }
  return all;
}

async function searchTmdb(nazev, rok, typ) {
  const endpoint = typ === "tv" ? "search/tv" : "search/movie";
  const getTitle = item => (typ === "tv" ? item.name : item.title) || null;
  const getYear = item => {
    const d = typ === "tv" ? item.first_air_date : item.release_date;
    return d ? d.slice(0, 4) : null;
  };

  const doFetch = async (withYear) => {
    const yearParam = withYear && rok
      ? (typ === "tv" ? `&first_air_date_year=${rok}` : `&year=${rok}`)
      : "";
    const url = `https://api.themoviedb.org/3/${endpoint}?api_key=${TMDB_KEY}&query=${encodeURIComponent(nazev)}${yearParam}&language=cs`;
    const res = await fetch(url);
    if (!res.ok) return [];
    const json = await res.json();
    return json.results ?? [];
  };

  let results = await doFetch(true);
  if (!results.length) results = await doFetch(false);

  return results.slice(0, 5).map(item => ({
    ceskyNazev: getTitle(item),
    posterUrl: item.poster_path ? `https://image.tmdb.org/t/p/w300${item.poster_path}` : null,
    rok: getYear(item),
  }));
}

function pickBest(candidates, rok) {
  if (!candidates.length) return null;
  if (candidates.length === 1) return candidates[0];
  // Rok se shoduje s 1. výsledkem
  if (candidates[0].rok === String(rok)) return candidates[0];
  return null; // nejasné
}

async function processTable(table, typ) {
  const zaznamy = await fetchAll(table);
  const bezPlakatu = zaznamy.filter(z => !z.posterUrl);

  console.log(`\n── ${table.toUpperCase()} ──────────────────────────────`);
  console.log(`Celkem: ${zaznamy.length} | Bez plakátu: ${bezPlakatu.length}`);
  if (!bezPlakatu.length) return { updated: 0, notFound: 0, ambiguous: [] };

  let updated = 0, notFound = 0;
  const ambiguous = [];

  for (let i = 0; i < bezPlakatu.length; i++) {
    const z = bezPlakatu[i];
    process.stdout.write(`[${i + 1}/${bezPlakatu.length}] ${z.nazev} (${z.rok || "?"})… `);

    let candidates;
    try {
      candidates = await searchTmdb(z.nazev, z.rok, typ);
    } catch (e) {
      console.log(`CHYBA: ${e.message}`);
      notFound++;
      await delay(DELAY_MS);
      continue;
    }
    await delay(DELAY_MS);

    const best = pickBest(candidates, z.rok);

    if (!best) {
      if (!candidates.length) {
        console.log("❌ nenalezeno");
        notFound++;
      } else {
        console.log(`⚠️  ${candidates.length} kandidátů, rok neodpovídá`);
        ambiguous.push({ ...z, _typ: typ, candidates });
      }
      continue;
    }

    if (!best.posterUrl) {
      console.log("⚠️  nalezeno, ale bez plakátu");
      notFound++;
      continue;
    }

    if (!DRY_RUN) {
      const { error } = await supabase.from(table).update({ posterUrl: best.posterUrl }).eq("id", z.id);
      if (error) {
        console.log(`CHYBA uložení: ${error.message}`);
        notFound++;
        continue;
      }
    }

    console.log(`✅${DRY_RUN ? " [dry]" : ""} ${best.ceskyNazev} (${best.rok})`);
    updated++;
  }

  return { updated, notFound, ambiguous };
}

async function run() {
  if (DRY_RUN) {
    console.log("⚠️  DRY-RUN režim – do Supabase se nic neukládá\n");
  } else if (serviceKeyArg) {
    console.log("Používám service role key (RLS bypass).\n");
  } else {
    const { error } = await supabase.auth.signInWithPassword({ email: EMAIL, password: PASSWORD });
    if (error) { console.error("Přihlášení selhalo:", error.message); process.exit(1); }
    console.log("Přihlášen.\n");
  }

  const filmyResult = await processTable("filmy", "movie");
  const serialyResult = await processTable("serialy", "tv");

  const totalUpdated = filmyResult.updated + serialyResult.updated;
  const totalNotFound = filmyResult.notFound + serialyResult.notFound;
  const allAmbiguous = [...filmyResult.ambiguous, ...serialyResult.ambiguous];

  console.log("\n══════════════════════════════════════════");
  console.log(`✅ Aktualizováno: ${totalUpdated}`);
  console.log(`❌ Nenalezeno / bez plakátu: ${totalNotFound}`);
  console.log(`⚠️  Nejasné (více kandidátů): ${allAmbiguous.length}`);

  if (allAmbiguous.length) {
    console.log("\n── NEJASNÉ – zkontroluj ručně ───────────");
    allAmbiguous.forEach(z => {
      console.log(`\n  ${z.nazev} (${z.rok || "?"}) [${z._typ}]`);
      z.candidates.forEach((c, i) =>
        console.log(`    ${i + 1}. ${c.ceskyNazev} (${c.rok})${c.posterUrl ? "" : " – bez plakátu"}`)
      );
    });
  }
}

run().catch(err => { console.error(err); process.exit(1); });
