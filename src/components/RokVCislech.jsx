import { useState, useMemo } from "react";
import { T, F, useMobile } from "../theme";
import { BilCard, BarChart, BarLabels, BilStat } from "./primitives";

const MONTHS_CZ = ['Led','Úno','Bře','Dub','Kvě','Čer','Čvc','Srp','Zář','Říj','Lis','Pro'];
const MONTHS_FULL = ['Leden','Únor','Březen','Duben','Květen','Červen','Červenec','Srpen','Září','Říjen','Listopad','Prosinec'];

function Highlight({ label, value, sub, color, wide }) {
  return (
    <div style={{
      background: T.surface, border: `1px solid ${T.border}`,
      borderRadius: 10, padding: "20px 24px",
      gridColumn: wide ? "1 / -1" : undefined,
    }}>
      <div style={{ fontFamily: F.mono, fontSize: 10, color: T.muted, letterSpacing: "0.12em", textTransform: "uppercase", marginBottom: 6 }}>{label}</div>
      <div style={{ fontFamily: F.display, fontSize: wide ? 28 : 22, fontWeight: 700, color: color ?? T.text, letterSpacing: "-0.02em", lineHeight: 1.2 }}>{value || "—"}</div>
      {sub && <div style={{ fontFamily: F.mono, fontSize: 11, color: T.muted, marginTop: 4 }}>{sub}</div>}
    </div>
  );
}

function BigNumber({ number, label, color }) {
  return (
    <div style={{ textAlign: "center", padding: "20px 16px" }}>
      <div style={{ fontFamily: F.display, fontSize: 64, fontWeight: 800, color: color ?? T.text, letterSpacing: "-0.04em", lineHeight: 1 }}>{number}</div>
      <div style={{ fontFamily: F.mono, fontSize: 11, color: T.muted, letterSpacing: "0.1em", textTransform: "uppercase", marginTop: 6 }}>{label}</div>
    </div>
  );
}

function Delta({ value, suffix = "" }) {
  if (!value && value !== 0) return <span style={{ color: T.muted }}>—</span>;
  const positive = value > 0;
  const color = positive ? T.green : value < 0 ? T.danger : T.muted;
  return (
    <span style={{ color, fontFamily: F.mono, fontSize: 12 }}>
      {positive ? "+" : ""}{value}{suffix}
    </span>
  );
}

export function RokVCislech({ filmy, serialy, herci, reziseri }) {
  const isMobile = useMobile();
  const currentYear = new Date().getFullYear();
  const availableYears = useMemo(() => {
    const years = new Set();
    filmy.forEach(f => { if (f.datum) years.add(parseInt(f.datum.slice(0, 4))); });
    serialy.forEach(s => {
      const d = s.konecSledovani || s.zacatekSledovani;
      if (d) years.add(parseInt(d.slice(0, 4)));
    });
    return Array.from(years).sort((a, b) => b - a);
  }, [filmy, serialy]);

  const [year, setYear] = useState(currentYear);
  const prevYear = year - 1;

  const stats = useMemo(() => {
    const filmyRoku = filmy.filter(f => f.datum?.startsWith(String(year)));
    const serialyRoku = serialy.filter(s => (s.konecSledovani || s.zacatekSledovani)?.startsWith(String(year)));
    const filmyPrev = filmy.filter(f => f.datum?.startsWith(String(prevYear)));
    const serialyPrev = serialy.filter(s => (s.konecSledovani || s.zacatekSledovani)?.startsWith(String(prevYear)));

    const totalFilmy = filmyRoku.length;
    const totalSerialy = serialyRoku.length;
    const totalPrev = filmyPrev.length + serialyPrev.length;

    const totalMin = filmyRoku.filter(f => f.stopaz).reduce((a, f) => a + (parseInt(f.stopaz) || 0), 0);
    const totalHod = Math.round(totalMin / 60);

    const ratedFilmy = filmyRoku.filter(f => f.hodnoceni);
    const ratedSerialy = serialyRoku.filter(s => s.hodnoceni);
    const allRated = [...ratedFilmy, ...ratedSerialy];
    const avgRating = allRated.length
      ? (allRated.reduce((s, x) => s + x.hodnoceni, 0) / allRated.length)
      : null;

    const allRatedPrev = [
      ...filmyPrev.filter(f => f.hodnoceni),
      ...serialyPrev.filter(s => s.hodnoceni),
    ];
    const avgPrev = allRatedPrev.length
      ? (allRatedPrev.reduce((s, x) => s + x.hodnoceni, 0) / allRatedPrev.length)
      : null;

    // Nejlepší / nejhorší film
    const bestFilm = ratedFilmy.length
      ? ratedFilmy.reduce((a, b) => (b.hodnoceni ?? 0) > (a.hodnoceni ?? 0) ? b : a)
      : null;
    const worstFilm = ratedFilmy.filter(f => f.hodnoceni).length
      ? ratedFilmy.filter(f => f.hodnoceni).reduce((a, b) => (b.hodnoceni ?? 10) < (a.hodnoceni ?? 10) ? b : a)
      : null;
    const bestSerial = ratedSerialy.length
      ? ratedSerialy.reduce((a, b) => (b.hodnoceni ?? 0) > (a.hodnoceni ?? 0) ? b : a)
      : null;

    // Nejaktivnější měsíc
    const monthCounts = Array.from({ length: 12 }, (_, i) => {
      const m = String(i + 1).padStart(2, "0");
      return filmyRoku.filter(f => f.datum?.slice(5, 7) === m).length
           + serialyRoku.filter(s => (s.konecSledovani || s.zacatekSledovani)?.slice(5, 7) === m).length;
    });
    const bestMonthIdx = monthCounts.indexOf(Math.max(...monthCounts));
    const bestMonthCount = monthCounts[bestMonthIdx];

    // Oblíbený žánr
    const genreCount = {};
    [...filmyRoku, ...serialyRoku].forEach(x => (x.zanry ?? []).forEach(z => { genreCount[z] = (genreCount[z] || 0) + 1; }));
    const topGenre = Object.entries(genreCount).sort((a, b) => b[1] - a[1])[0];

    // Oblíbená platforma
    const platCount = {};
    [...filmyRoku, ...serialyRoku].forEach(x => { if (x.platforma) platCount[x.platforma] = (platCount[x.platforma] || 0) + 1; });
    const topPlat = Object.entries(platCount).sort((a, b) => b[1] - a[1])[0];

    // Oblíbený režisér
    const rezCount = {};
    filmyRoku.forEach(f => (f.reziserIds ?? []).forEach(id => { rezCount[id] = (rezCount[id] || 0) + 1; }));
    const topRezId = Object.entries(rezCount).sort((a, b) => b[1] - a[1])[0];
    const topRez = topRezId ? reziseri.find(r => r.id === topRezId[0]) : null;

    // Oblíbený herec
    const hercCount = {};
    [...filmyRoku, ...serialyRoku].forEach(x => (x.herciIds ?? []).forEach(id => { hercCount[id] = (hercCount[id] || 0) + 1; }));
    const topHercId = Object.entries(hercCount).sort((a, b) => b[1] - a[1])[0];
    const topHerc = topHercId ? herci.find(h => h.id === topHercId[0]) : null;

    // Měsíční chart
    const monthData = MONTHS_CZ.map((label, i) => ({ label, value: monthCounts[i] }));

    // Rating histogram
    const ratingData = Array.from({ length: 10 }, (_, i) => ({ label: String(i + 1), value: 0 }));
    allRated.forEach(x => { if (x.hodnoceni) ratingData[x.hodnoceni - 1].value++; });

    return {
      totalFilmy, totalSerialy, totalPrev, totalHod, totalMin,
      filmyPrevCount: filmyPrev.length, serialyPrevCount: serialyPrev.length,
      avgRating, avgPrev,
      bestFilm, worstFilm, bestSerial,
      bestMonthIdx, bestMonthCount,
      topGenre, topPlat, topRez, topRezCount: topRezId?.[1],
      topHerc, topHercCount: topHercId?.[1],
      monthData, ratingData,
      allRatedCount: allRated.length,
    };
  }, [filmy, serialy, herci, reziseri, year, prevYear]);

  const { totalFilmy, totalSerialy, totalPrev, totalHod, avgRating, avgPrev,
    filmyPrevCount, serialyPrevCount,
    bestFilm, worstFilm, bestSerial, bestMonthIdx, bestMonthCount,
    topGenre, topPlat, topRez, topRezCount, topHerc, topHercCount,
    monthData, ratingData, allRatedCount } = stats;

  const totalThisYear = totalFilmy + totalSerialy;
  const deltaCelkem = totalPrev > 0 ? totalThisYear - totalPrev : null;
  const deltaRating = avgRating && avgPrev ? parseFloat((avgRating - avgPrev).toFixed(1)) : null;

  return (
    <div>
      {/* Masthead */}
      <div style={{
        display: "grid", gridTemplateColumns: isMobile ? "1fr" : "1fr auto",
        alignItems: "flex-end", gap: 32,
        paddingBottom: 24, marginBottom: 32,
        borderBottom: `1px solid ${T.border}`,
      }}>
        <div>
          <div style={{ fontFamily: F.mono, fontSize: 11, color: T.muted, letterSpacing: "0.18em", textTransform: "uppercase", marginBottom: 8 }}>
            Bilance · Rok v číslech
          </div>
          <h1 style={{ margin: 0, fontFamily: F.sans, fontSize: isMobile ? 26 : 32, fontWeight: 700, color: T.text, letterSpacing: "-0.025em", lineHeight: 1.1 }}>
            Rok {year}
          </h1>
        </div>
        {/* Year selector */}
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
          {availableYears.slice(0, 8).map(y => (
            <button key={y} onClick={() => setYear(y)} style={{
              padding: "6px 14px", borderRadius: 6, border: `1px solid ${y === year ? T.text : T.border}`,
              background: y === year ? T.text : "transparent",
              color: y === year ? T.bg : T.muted,
              fontFamily: F.mono, fontSize: 13, fontWeight: y === year ? 700 : 400,
              cursor: "pointer",
            }}>{y}</button>
          ))}
        </div>
      </div>

      {totalThisYear === 0 ? (
        <div style={{ textAlign: "center", color: T.muted, padding: "60px 0", fontSize: 14, fontFamily: F.mono }}>
          Pro rok {year} nejsou žádné záznamy.
        </div>
      ) : (
        <>
          {/* Velká čísla */}
          <div style={{
            display: "grid",
            gridTemplateColumns: isMobile ? "1fr 1fr" : "repeat(4, 1fr)",
            gap: 1, background: T.border,
            border: `1px solid ${T.border}`, borderRadius: 10, overflow: "hidden",
            marginBottom: 32,
          }}>
            <div style={{ background: T.surface }}><BigNumber number={totalFilmy} label="filmů" color={T.purple} /></div>
            <div style={{ background: T.surface }}><BigNumber number={totalSerialy} label="seriálů" color={T.blue} /></div>
            {totalHod > 0
              ? <div style={{ background: T.surface }}><BigNumber number={totalHod} label="hodin" color={T.gold} /></div>
              : <div style={{ background: T.surface }}><BigNumber number={totalThisYear} label="celkem" color={T.text} /></div>
            }
            <div style={{ background: T.surface }}><BigNumber number={avgRating ? avgRating.toFixed(1) : "—"} label={`průměr (${allRatedCount}×)`} color={avgRating >= 7 ? T.green : avgRating >= 5 ? T.orange : T.danger} /></div>
          </div>

          {/* Highlights grid */}
          <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : "1fr 1fr", gap: 12, marginBottom: 32 }}>
            {bestFilm && (
              <Highlight
                label="Nejlepší film roku"
                value={bestFilm.ceskyNazev || bestFilm.nazev}
                sub={`${bestFilm.nazev !== (bestFilm.ceskyNazev || bestFilm.nazev) ? bestFilm.nazev + " · " : ""}hodnocení ${bestFilm.hodnoceni}/10`}
                color={T.green}
              />
            )}
            {worstFilm && worstFilm.id !== bestFilm?.id && (
              <Highlight
                label="Nejhorší film roku"
                value={worstFilm.ceskyNazev || worstFilm.nazev}
                sub={`hodnocení ${worstFilm.hodnoceni}/10`}
                color={T.danger}
              />
            )}
            {bestSerial && (
              <Highlight
                label="Nejlepší seriál roku"
                value={bestSerial.ceskyNazev || bestSerial.nazev}
                sub={`hodnocení ${bestSerial.hodnoceni}/10`}
                color={T.green}
              />
            )}
            {bestMonthCount > 0 && (
              <Highlight
                label="Nejaktivnější měsíc"
                value={MONTHS_FULL[bestMonthIdx]}
                sub={`${bestMonthCount} ${bestMonthCount === 1 ? "titul" : bestMonthCount < 5 ? "tituly" : "titulů"}`}
              />
            )}
            {topGenre && (
              <Highlight label="Oblíbený žánr" value={topGenre[0]} sub={`${topGenre[1]}× v tomto roce`} />
            )}
            {topPlat && (
              <Highlight label="Oblíbená platforma" value={topPlat[0]} sub={`${topPlat[1]}× v tomto roce`} />
            )}
            {topRez && (
              <Highlight label="Nejsledovanější režisér" value={topRez.jmeno} sub={`${topRezCount} ${topRezCount === 1 ? "film" : topRezCount < 5 ? "filmy" : "filmů"}`} />
            )}
            {topHerc && (
              <Highlight label="Nejsledovanější herec/herečka" value={topHerc.jmeno} sub={`${topHercCount} ${topHercCount === 1 ? "titul" : topHercCount < 5 ? "tituly" : "titulů"}`} />
            )}
          </div>

          {/* Měsíce + hodnocení */}
          <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : "1fr 1fr", gap: 32, marginBottom: 32 }}>
            <BilCard title={`Aktivita ${year}`} meta={`${totalThisYear} titulů`}>
              <BarChart data={monthData} height={110} accent />
              <BarLabels data={monthData} />
            </BilCard>
            <BilCard title="Distribuce hodnocení" meta={allRatedCount > 0 ? `${allRatedCount} hodnocených` : "žádná hodnocení"}>
              <BarChart data={ratingData} height={110} accent />
              <BarLabels data={ratingData} />
            </BilCard>
          </div>

          {/* Porovnání s minulým rokem */}
          {totalPrev > 0 && (
            <div style={{ background: T.surface, border: `1px solid ${T.border}`, borderRadius: 10, padding: "20px 24px" }}>
              <div style={{ fontFamily: F.mono, fontSize: 10, color: T.muted, letterSpacing: "0.12em", textTransform: "uppercase", marginBottom: 16 }}>
                vs. rok {prevYear}
              </div>
              <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr 1fr" : "repeat(4, 1fr)", gap: 20 }}>
                <div>
                  <div style={{ fontFamily: F.mono, fontSize: 10, color: T.muted, marginBottom: 4 }}>Titulů celkem</div>
                  <div style={{ fontFamily: F.display, fontSize: 20, fontWeight: 700, color: T.text }}>{totalThisYear}</div>
                  {deltaCelkem !== null && <div style={{ marginTop: 2 }}><Delta value={deltaCelkem} /> oproti {prevYear}</div>}
                </div>
                {avgRating && (
                  <div>
                    <div style={{ fontFamily: F.mono, fontSize: 10, color: T.muted, marginBottom: 4 }}>Průměrné hodnocení</div>
                    <div style={{ fontFamily: F.display, fontSize: 20, fontWeight: 700, color: T.text }}>{avgRating.toFixed(1)}</div>
                    {deltaRating !== null && <div style={{ marginTop: 2 }}><Delta value={deltaRating} /> oproti {prevYear}</div>}
                  </div>
                )}
                <div>
                  <div style={{ fontFamily: F.mono, fontSize: 10, color: T.muted, marginBottom: 4 }}>Filmů</div>
                  <div style={{ fontFamily: F.display, fontSize: 20, fontWeight: 700, color: T.text }}>{totalFilmy}</div>
                  <div style={{ marginTop: 2 }}><Delta value={totalFilmy - filmyPrevCount} /> oproti {prevYear}</div>
                </div>
                <div>
                  <div style={{ fontFamily: F.mono, fontSize: 10, color: T.muted, marginBottom: 4 }}>Seriálů</div>
                  <div style={{ fontFamily: F.display, fontSize: 20, fontWeight: 700, color: T.text }}>{totalSerialy}</div>
                  <div style={{ marginTop: 2 }}><Delta value={totalSerialy - serialyPrevCount} /> oproti {prevYear}</div>
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
