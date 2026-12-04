import { supabase } from "./lib/supabase";
import JSZip from "jszip";

export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
export const today = () => new Date().toISOString().slice(0, 10);
export const fmtDate = (s) => { if (!s) return ""; const [y, m, d] = s.split("-"); return `${d}.${m}.${y}`; };

export function toCSV(rows) {
  if (!rows.length) return "";
  const cols = Object.keys(rows[0]);
  const escape = v => {
    if (v == null) return "";
    const s = Array.isArray(v) ? v.join(", ") : String(v);
    return s.includes(",") || s.includes('"') || s.includes("\n") ? `"${s.replace(/"/g, '""')}"` : s;
  };
  return [cols.join(","), ...rows.map(r => cols.map(c => escape(r[c])).join(","))].join("\n");
}

export async function stahnoutZalohu() {
  const [filmy, serialy, herci, reziseri] = await Promise.all([
    supabase.from("filmy").select("*").range(0, 999).then(r => r.data ?? []),
    supabase.from("serialy").select("*").range(0, 999).then(r => r.data ?? []),
    supabase.from("herci").select("*").range(0, 999).then(r => r.data ?? []),
    supabase.from("reziseri").select("*").range(0, 999).then(r => r.data ?? []),
  ]);
  const zip = new JSZip();
  zip.file("filmy.csv", toCSV(filmy));
  zip.file("serialy.csv", toCSV(serialy));
  zip.file("herci.csv", toCSV(herci));
  zip.file("reziseri.csv", toCSV(reziseri));
  const blob = await zip.generateAsync({ type: "blob" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `filmoteka-zaloha-${today()}.zip`;
  a.click();
  URL.revokeObjectURL(url);
}

const TMDB_KEY = import.meta.env.VITE_TMDB_API_KEY;
export async function fetchTmdbData(nazev, rok, typ = "movie") {
  if (!TMDB_KEY || !nazev) return { ceskyNazev: null, posterUrl: null, candidates: [] };
  const endpoint = typ === "tv" ? "search/tv" : "search/movie";
  const getTitle = (item) => (typ === "tv" ? item.name : item.title) || null;
  const getYear = (item) => {
    const d = typ === "tv" ? item.first_air_date : item.release_date;
    return d ? d.slice(0, 4) : null;
  };
  const search = async (withYear) => {
    const yearParam = withYear && rok
      ? (typ === "tv" ? `&first_air_date_year=${rok}` : `&year=${rok}`)
      : "";
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 8000);
    try {
      const res = await fetch(`https://api.themoviedb.org/3/${endpoint}?api_key=${TMDB_KEY}&query=${encodeURIComponent(nazev)}${yearParam}&language=cs`, { signal: controller.signal });
      if (!res.ok) return [];
      const data = await res.json();
      return data.results ?? [];
    } finally {
      clearTimeout(timeout);
    }
  };
  try {
    let results = await search(true);
    if (!results.length) results = await search(false);
    if (!results.length) return { ceskyNazev: null, posterUrl: null, candidates: [] };

    const candidates = results.slice(0, 5).map(item => ({
      ceskyNazev: getTitle(item),
      posterUrl: item.poster_path ? `https://image.tmdb.org/t/p/w300${item.poster_path}` : null,
      rok: getYear(item),
      tmdbId: item.id,
    }));

    if (candidates.length === 1) {
      const c = candidates[0];
      return { ceskyNazev: c.ceskyNazev !== nazev ? c.ceskyNazev : null, posterUrl: c.posterUrl, candidates: [] };
    }

    return { ceskyNazev: null, posterUrl: null, candidates };
  } catch (e) { console.error("TMDB error:", e); return { ceskyNazev: null, posterUrl: null, candidates: [] }; }
}
