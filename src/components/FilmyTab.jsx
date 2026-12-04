import { useState, useMemo } from "react";
import { supabase } from "../lib/supabase";
import { T, F, inp, btnPrimary, btnSecondary, btnDanger, cardStyle, useMobile } from "../theme";
import { PAGE_SIZE } from "../constants";
import { useSettings } from "../theme";
import { useEscClose } from "../hooks";
import { fmtDate, uid, today, fetchTmdbData } from "../utils";
import {
  Modal, useConfirm, Field, TextInput, SelectInput, CheckInput,
  GenreSelector, RatingInput, PersonSearch, Rating, Pagination, Empty,
  DashKV, FilterPill, TabHeader,
} from "./primitives";

// ─── emptyFilm ────────────────────────────────────────────────────────────────
export const emptyFilm = () => ({
  id: uid(), datum: today(), nazev: "", ceskyNazev: "", zanry: [], rok: "", platforma: "",
  stopaz: "", reziserIds: [], herciIds: [],
  hodnoceni: null, rewatch: false, ceskyFilm: false, doporuceni: false, filmRoku: false, posterUrl: "",
});

// ─── FILM_SORT_OPTS ───────────────────────────────────────────────────────────
const FILM_SORT_OPTS = [
  { value: "datum-desc", label: "Datum zhlédnutí ↓" },
  { value: "datum-asc", label: "Datum zhlédnutí ↑" },
  { value: "hodnoceni-desc", label: "Hodnocení ↓" },
  { value: "nazev-asc", label: "Název A–Z" },
  { value: "rok-desc", label: "Rok výroby ↓" },
  { value: "rok-asc", label: "Rok výroby ↑" },
];

// ─── emptyFilmFilters / countActiveFilters ────────────────────────────────────
export const emptyFilmFilters = () => ({ hodnoceniMin: null, platformy: [], zanry: [], rewatch: null, ceskyFilm: null, doporuceni: null, rokOd: "", rokDo: "" });

export function countActiveFilters(f) {
  return [
    f.hodnoceniMin != null,
    f.platformy?.length > 0,
    f.zanry?.length > 0,
    f.rewatch != null,
    f.ceskyFilm != null,
    f.doporuceni != null,
    f.stav?.length > 0,
    f.rokOd,
    f.rokDo,
  ].filter(Boolean).length;
}

export { PAGE_SIZE };

// ─── FilmForm ─────────────────────────────────────────────────────────────────
export function FilmForm({ data, setData, herci, reziseri }) {
  const { platformy } = useSettings();
  const u = (k, v) => setData(d => ({ ...d, [k]: v }));
  const [tmdbLoading, setTmdbLoading] = useState(false);
  const [tmdbCandidates, setTmdbCandidates] = useState([]);
  const nacistZTmdb = async () => {
    setTmdbLoading(true);
    setTmdbCandidates([]);
    const result = await fetchTmdbData(data.nazev, data.rok, "movie");
    if (result.candidates?.length) {
      setTmdbCandidates(result.candidates);
    } else {
      if (result.ceskyNazev) u("ceskyNazev", result.ceskyNazev);
      if (result.posterUrl) u("posterUrl", result.posterUrl);
    }
    setTmdbLoading(false);
  };
  const pickCandidate = (c) => {
    if (c.ceskyNazev && c.ceskyNazev !== data.nazev) u("ceskyNazev", c.ceskyNazev);
    if (c.posterUrl) u("posterUrl", c.posterUrl);
    setTmdbCandidates([]);
  };
  return (
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0 20px" }}>
      <div style={{ gridColumn: "1/-1" }}>
        <TextInput label="Originální název *" value={data.nazev} onChange={v => u("nazev", v)} />
      </div>
      <div style={{ gridColumn: "1/-1" }}>
        <div style={{ display: "flex", gap: 8, alignItems: "flex-end" }}>
          <div style={{ flex: 1 }}>
            <TextInput label="Český název" value={data.ceskyNazev} onChange={v => u("ceskyNazev", v)} />
          </div>
          <button onClick={nacistZTmdb} disabled={tmdbLoading || !data.nazev} style={{ ...btnSecondary, marginBottom: 12, whiteSpace: "nowrap", opacity: (!data.nazev || tmdbLoading) ? 0.5 : 1 }}>
            {tmdbLoading ? "…" : "Načíst z TMDB"}
          </button>
        </div>
        {tmdbCandidates.length > 0 && (
          <div style={{ marginBottom: 12 }}>
            <div style={{ fontSize: 11, color: T.muted, marginBottom: 6 }}>Nalezeno více výsledků – vyber správný film:</div>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              {tmdbCandidates.map(c => (
                <button key={c.tmdbId} onClick={() => pickCandidate(c)} style={{
                  background: T.surface, border: `1px solid ${T.border}`, borderRadius: 6,
                  padding: 6, cursor: "pointer", textAlign: "center", width: 90,
                  display: "flex", flexDirection: "column", alignItems: "center", gap: 4,
                }}>
                  {c.posterUrl
                    ? <img src={c.posterUrl} alt={c.ceskyNazev} style={{ width: 72, height: 108, objectFit: "cover", borderRadius: 4 }} />
                    : <div style={{ width: 72, height: 108, background: T.border, borderRadius: 4, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 10, color: T.muted }}>bez plakátu</div>
                  }
                  <div style={{ fontSize: 10, color: T.text, lineHeight: 1.3, wordBreak: "break-word" }}>{c.ceskyNazev}</div>
                  {c.rok && <div style={{ fontSize: 9, color: T.muted }}>{c.rok}</div>}
                </button>
              ))}
              <button onClick={() => setTmdbCandidates([])} style={{
                background: "transparent", border: `1px solid ${T.border}`, borderRadius: 6,
                padding: 6, cursor: "pointer", fontSize: 11, color: T.muted, alignSelf: "flex-start",
              }}>✕ zrušit</button>
            </div>
          </div>
        )}
      </div>
      <TextInput label="Datum zhlédnutí" value={data.datum} onChange={v => u("datum", v)} type="date" />
      <TextInput label="Rok vydání" value={data.rok} onChange={v => u("rok", v)} type="number" placeholder="2024" />
      <SelectInput label="Platforma" value={data.platforma} onChange={v => u("platforma", v)} options={platformy} />
      <TextInput label="Stopáž (min)" value={data.stopaz} onChange={v => u("stopaz", v)} type="number" placeholder="120" />
      <div style={{ gridColumn: "1/-1" }}>
        <GenreSelector value={data.zanry} onChange={v => u("zanry", v)} />
      </div>
      <div style={{ gridColumn: "1/-1" }}>
        <PersonSearch label="Režisér" persons={reziseri} selected={data.reziserIds} onChange={v => u("reziserIds", v)} multi />
      </div>
      <div style={{ gridColumn: "1/-1" }}>
        <PersonSearch label="Herci" persons={herci} selected={data.herciIds} onChange={v => u("herciIds", v)} multi />
      </div>
      <div style={{ gridColumn: "1/-1" }}>
        <RatingInput value={data.hodnoceni} onChange={v => u("hodnoceni", v)} />
      </div>
      <Field label="Příznaky">
        <CheckInput label="Rewatch" checked={data.rewatch} onChange={v => u("rewatch", v)} />
        <CheckInput label="Český film" checked={data.ceskyFilm} onChange={v => u("ceskyFilm", v)} />
        <CheckInput label="Doporučil bych" checked={data.doporuceni} onChange={v => u("doporuceni", v)} />
        <CheckInput label="Film roku ⭐" checked={data.filmRoku} onChange={v => u("filmRoku", v)} />
      </Field>
    </div>
  );
}

// ─── FilmTableHeader ──────────────────────────────────────────────────────────
const FILM_COLS = "80px minmax(0,1fr) 120px 100px 54px 160px";

function FilmTableHeader() {
  const isMobile = useMobile();
  if (isMobile) return null;
  return (
    <div style={{
      display: "grid", gridTemplateColumns: FILM_COLS, gap: 12,
      padding: "8px 16px", borderBottom: `1px solid ${T.border}`,
      fontFamily: F.mono, fontSize: 9, color: T.muted,
      letterSpacing: "0.14em", textTransform: "uppercase",
      background: T.surface,
    }}>
      <div>datum</div><div>název</div><div>žánr</div><div>platforma</div><div>stopáž</div><div style={{ paddingLeft: 16 }}>hodnocení</div>
    </div>
  );
}

// ─── FilmDetailModal ──────────────────────────────────────────────────────────
export function FilmDetailModal({ film: initialFilm, filmy, herci, reziseri, onClose, onEdit, isAdmin }) {
  const [film, setFilm] = useState(initialFilm);
  const isMobile = useMobile();
  useEscClose(onClose);
  const filmReziseri = reziseri.filter(r => (film.reziserIds ?? []).includes(r.id));
  const filmHerci = herci.filter(h => (film.herciIds ?? []).includes(h.id));
  const ratingColor = film.hodnoceni >= 9 ? T.green : film.hodnoceni <= 4 && film.hodnoceni > 0 ? T.danger : T.text;

  const odRezisera = filmy
    .filter(f => f.id !== film.id && !f.rewatch && (film.reziserIds ?? []).some(rid => (f.reziserIds ?? []).includes(rid)))
    .sort((a, b) => (b.hodnoceni ?? 0) - (a.hodnoceni ?? 0))
    .slice(0, 6);

  const podobne = filmy
    .filter(f => f.id !== film.id && f.hodnoceni === film.hodnoceni && (film.zanry ?? []).some(z => (f.zanry ?? []).includes(z)))
    .sort((a, b) => (b.datum ?? "").localeCompare(a.datum ?? ""))
    .slice(0, 6);

  const SideSection = ({ title, items }) => (
    <div style={{ marginBottom: 28 }}>
      <div style={{ fontFamily: F.mono, fontSize: 10, color: T.muted, letterSpacing: "0.12em", textTransform: "uppercase", paddingBottom: 6, borderBottom: `1px solid ${T.text}`, marginBottom: 10 }}>{title}</div>
      {items.length === 0 && <div style={{ fontFamily: F.mono, fontSize: 11, color: T.muted }}>Žádné záznamy.</div>}
      {items.map((f, i) => (
        <div key={f.id} onClick={() => setFilm(f)} style={{ display: "grid", gridTemplateColumns: "1fr 36px 36px", gap: 8, padding: "7px 0", borderBottom: i < items.length - 1 ? `1px solid ${T.border}` : "none", alignItems: "baseline", cursor: "pointer" }}
          onMouseEnter={e => e.currentTarget.style.background = T.elevated}
          onMouseLeave={e => e.currentTarget.style.background = "transparent"}>
          <span style={{ fontFamily: F.display, fontSize: 14, fontWeight: 500, color: T.gold, letterSpacing: "-0.01em" }}>{f.nazev}</span>
          <span style={{ fontFamily: F.mono, fontSize: 10, color: T.muted, textAlign: "right" }}>{f.rok}</span>
          <span style={{ fontFamily: F.display, fontSize: 15, fontWeight: 500, color: f.hodnoceni >= 9 ? T.green : f.hodnoceni <= 4 && f.hodnoceni ? T.danger : T.text, textAlign: "right" }}>{f.hodnoceni ?? "—"}</span>
        </div>
      ))}
    </div>
  );

  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.75)", display: "flex", alignItems: isMobile ? "flex-end" : "center", justifyContent: "center", zIndex: 1000, padding: isMobile ? 0 : 24 }}
      onClick={e => e.target === e.currentTarget && onClose()}>
      <div style={{ background: T.bg, width: "100%", maxWidth: 960, height: isMobile ? "92vh" : "auto", maxHeight: "92vh", display: "flex", flexDirection: "column" }}>
        {/* Masthead */}
        <div style={{ padding: isMobile ? "16px 16px 12px" : "28px 36px 20px", borderBottom: `1px solid ${T.border}`, flexShrink: 0 }}>
          <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : "1fr auto", gap: 24, alignItems: "flex-end" }}>
            <div>
              <h2 style={{ margin: 0, fontFamily: F.sans, fontSize: isMobile ? 24 : 42, fontWeight: 700, color: T.text, letterSpacing: "-0.025em", lineHeight: 1.1 }}>
                {film.nazev}
              </h2>
              {film.ceskyNazev && <div style={{ fontFamily: F.sans, fontSize: 14, color: T.muted, fontStyle: "italic", marginTop: 6 }}>({film.ceskyNazev})</div>}
            </div>
            {!isMobile && film.hodnoceni && (
              <div style={{ textAlign: "right" }}>
                <div style={{ fontFamily: F.mono, fontSize: 10, color: T.muted, letterSpacing: "0.12em", textTransform: "uppercase", marginBottom: 4 }}>hodnocení</div>
                <div style={{ fontFamily: F.display, fontSize: 96, fontWeight: 500, color: ratingColor, letterSpacing: "-0.06em", lineHeight: 0.85 }}>
                  {film.hodnoceni}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Body */}
        <div style={{ overflowY: "auto", flex: 1, padding: isMobile ? "12px 16px" : "24px 36px", WebkitOverflowScrolling: "touch" }}>
          <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : "200px 1fr 1fr", gap: isMobile ? 20 : 32 }}>
            {/* LEFT — metadata + obsazení */}
            <div>
              <div style={{ fontFamily: F.mono, fontSize: 10, color: T.muted, letterSpacing: "0.12em", textTransform: "uppercase", paddingBottom: 6, borderBottom: `1px solid ${T.text}`, marginBottom: 10 }}>Informace</div>
              {film.posterUrl && (
                <img src={film.posterUrl} alt={film.nazev}
                  style={{ width: "100%", borderRadius: 6, marginBottom: 16, display: "block", border: `1px solid ${T.border}` }} />
              )}
              {[
                ["datum", film.datum ? fmtDate(film.datum) : null],
                ["rok výroby", film.rok],
                ["délka", film.stopaz ? `${film.stopaz} min` : null],
                ["platforma", film.platforma],
                ["žánr", (film.zanry ?? []).join(", ") || null],
                ["český film", film.ceskyFilm ? "Ano" : null],
                ["rewatch", film.rewatch ? "Ano" : null],
              ].filter(([, v]) => v).map(([k, v]) => (
                <div key={k} style={{ display: "grid", gridTemplateColumns: "80px 1fr", gap: 8, padding: "5px 0", borderBottom: `1px solid ${T.border}`, fontFamily: F.mono, fontSize: 11, alignItems: "baseline" }}>
                  <span style={{ color: T.muted }}>{k}</span>
                  <span style={{ color: T.text }}>{v}</span>
                </div>
              ))}
              {filmReziseri.length > 0 && (
                <div style={{ marginTop: 20 }}>
                  <div style={{ fontFamily: F.mono, fontSize: 10, color: T.muted, letterSpacing: "0.12em", textTransform: "uppercase", paddingBottom: 6, borderBottom: `1px solid ${T.text}`, marginBottom: 10 }}>Režie</div>
                  {filmReziseri.map((r, i) => (
                    <div key={r.id} style={{ padding: "6px 0", borderBottom: i < filmReziseri.length - 1 ? `1px solid ${T.border}` : "none", fontFamily: F.display, fontSize: 14, fontWeight: 500, color: T.text, letterSpacing: "-0.01em" }}>{r.jmeno}</div>
                  ))}
                </div>
              )}
              {filmHerci.length > 0 && (
                <div style={{ marginTop: 20 }}>
                  <div style={{ fontFamily: F.mono, fontSize: 10, color: T.muted, letterSpacing: "0.12em", textTransform: "uppercase", paddingBottom: 6, borderBottom: `1px solid ${T.text}`, marginBottom: 10 }}>Obsazení</div>
                  {filmHerci.map((h, i) => (
                    <div key={h.id} style={{ padding: "6px 0", borderBottom: i < filmHerci.length - 1 ? `1px solid ${T.border}` : "none", fontFamily: F.display, fontSize: 14, fontWeight: 500, color: T.text, letterSpacing: "-0.01em" }}>{h.jmeno}</div>
                  ))}
                </div>
              )}
              {film.poznamka && (
                <div style={{ marginTop: 20 }}>
                  <div style={{ fontFamily: F.mono, fontSize: 10, color: T.muted, letterSpacing: "0.12em", textTransform: "uppercase", paddingBottom: 6, borderBottom: `1px solid ${T.text}`, marginBottom: 10 }}>Poznámka</div>
                  <p style={{ margin: 0, fontSize: 13, color: T.text, lineHeight: 1.55, fontFamily: F.sans }}>{film.poznamka}</p>
                </div>
              )}
            </div>

            {/* MIDDLE — od stejného režiséra */}
            <SideSection title={filmReziseri.length > 0 ? `Od ${filmReziseri.map(r => r.jmeno).join(", ")}` : "Od stejného režiséra"} items={odRezisera} />

            {/* RIGHT — ze stejného žánru */}
            <SideSection title={`Žánr · hodnocení ${film.hodnoceni ?? "—"}`} items={podobne} />
          </div>
        </div>

        {/* Footer */}
        <div style={{ padding: isMobile ? "10px 16px" : "12px 36px", borderTop: `1px solid ${T.border}`, display: "flex", justifyContent: "flex-end", gap: 8, flexShrink: 0 }}>
          {isAdmin && <button onClick={() => { onClose(); onEdit(film); }} style={{ ...btnSecondary, fontFamily: F.mono, fontSize: 11 }}>Upravit</button>}
          <button onClick={onClose} style={{ ...btnSecondary, fontFamily: F.mono, fontSize: 11 }}>Zavřít</button>
        </div>
      </div>
    </div>
  );
}

// ─── FilmCard ─────────────────────────────────────────────────────────────────
function FilmCard({ film, herci, reziseri, onEdit, onDelete, onDetail, isAdmin }) {
  const isMobile = useMobile();
  const [hover, setHover] = useState(false);
  const filmReziseri = reziseri.filter(r => (film.reziserIds ?? []).includes(r.id));
  const filmHerci = herci.filter(h => (film.herciIds ?? []).includes(h.id));
  const ratingColor = film.hodnoceni >= 8 ? T.green : film.hodnoceni <= 4 && film.hodnoceni > 0 ? T.danger : T.text;
  const rowHighlight = film.hodnoceni >= 8 ? T.green + "22" : film.hodnoceni <= 4 && film.hodnoceni > 0 ? T.danger + "22" : null;

  if (isMobile) {
    return (
      <div style={{ ...cardStyle, borderColor: hover ? T.borderHover : T.border }}
        onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}>
        <div style={{ flexShrink: 0, marginRight: 12, minWidth: 38 }}>
          <div style={{ fontSize: 13, fontWeight: 500, color: T.gold, lineHeight: 1, fontFamily: F.mono }}>{fmtDate(film.datum).slice(0, 5)}</div>
          <div style={{ fontSize: 10, color: T.inkMuted, marginTop: 2, fontFamily: F.mono }}>{fmtDate(film.datum).slice(6)}</div>
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: "flex", alignItems: "baseline", gap: 6, marginBottom: 2 }}>
            <span onClick={() => onDetail && onDetail(film)} style={{ fontSize: 14, fontWeight: 500, color: T.text, fontFamily: F.display, cursor: "pointer" }} onMouseEnter={e => e.target.style.color=T.gold} onMouseLeave={e => e.target.style.color=T.text}>{film.nazev}</span>
            {film.rok && <span style={{ color: T.inkMuted, fontSize: 10, fontFamily: F.mono }}>{film.rok}</span>}
          </div>
          {film.ceskyNazev && <div style={{ fontSize: 11, color: T.inkMuted, fontStyle: "italic", marginBottom: 3 }}>({film.ceskyNazev})</div>}
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap", alignItems: "center" }}>
            {film.platforma && <span style={{ fontFamily: F.mono, fontSize: 10, color: T.inkMuted }}>{film.platforma}</span>}
            {(film.zanry ?? []).length > 0 && <span style={{ fontSize: 11, color: T.inkMuted }}>{film.zanry.join(", ")}</span>}
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 6, marginLeft: 10, flexShrink: 0 }}>
          {film.hodnoceni && <span style={{ fontFamily: F.display, fontSize: 18, fontWeight: 500, color: ratingColor, lineHeight: 1 }}>{film.hodnoceni}</span>}
          <div style={{ display: "flex", gap: 4 }}>
            {isAdmin && <button onClick={() => onEdit(film)} style={btnSecondary}>Upravit</button>}
            {isAdmin && <button onClick={() => onDelete(film.id)} style={btnDanger}>✕</button>}
          </div>
        </div>
      </div>
    );
  }

  const accentBorder = film.hodnoceni >= 8 ? T.green : film.hodnoceni <= 4 && film.hodnoceni > 0 ? T.danger : "transparent";

  return (
    <div style={{
      display: "grid", gridTemplateColumns: FILM_COLS, gap: 12,
      padding: "12px 16px 12px 13px", alignItems: "center",
      borderBottom: `1px solid ${T.border}`,
      borderLeft: `3px solid ${accentBorder}`,
      background: hover ? T.elevated : rowHighlight ?? T.surface,
      transition: "background 0.1s",
      cursor: "default",
    }}
      onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}>
      {/* Datum */}
      <div style={{ fontFamily: F.mono, fontSize: 11, color: T.inkMuted }}>
        {film.datum ? fmtDate(film.datum) : "—"}
      </div>
      {/* Název */}
      <div>
        <div style={{ display: "flex", alignItems: "baseline", gap: 8, flexWrap: "wrap" }}>
          <span onClick={() => onDetail && onDetail(film)}
            style={{ fontFamily: F.display, fontSize: 18, fontWeight: 500, color: T.text, letterSpacing: "-0.02em", cursor: "pointer" }}
            onMouseEnter={e => e.target.style.color=T.gold} onMouseLeave={e => e.target.style.color=T.text}>{film.nazev}</span>
          {film.rok && <span style={{ fontFamily: F.mono, fontSize: 10, color: T.inkMuted }}>{film.rok}</span>}
          {film.ceskyFilm && <span style={{ fontFamily: F.mono, fontSize: 9, color: T.gold, letterSpacing: "0.1em" }}>cz</span>}
          {film.rewatch && <span style={{ fontFamily: F.mono, fontSize: 9, color: T.muted, letterSpacing: "0.1em" }}>↺ rw</span>}
        </div>
        {film.ceskyNazev && <div style={{ fontFamily: F.sans, fontSize: 11, color: T.inkMuted, fontStyle: "italic", marginTop: 1 }}>({film.ceskyNazev})</div>}
        {(filmReziseri.length > 0 || filmHerci.length > 0) && (
          <div style={{ fontFamily: F.mono, fontSize: 10, marginTop: 3, letterSpacing: "0.02em" }}>
            {filmReziseri.length > 0 && (
              <span style={{ color: T.inkMuted }}>rež. {filmReziseri.map(r => r.jmeno).join(", ")}</span>
            )}
            {filmReziseri.length > 0 && filmHerci.length > 0 && <span style={{ color: T.inkMuted }}> · </span>}
            {filmHerci.length > 0 && (
              <span style={{ color: T.inkMuted }}>{filmHerci.map(h => h.jmeno).join(", ")}</span>
            )}
          </div>
        )}
      </div>
      {/* Žánr */}
      <div style={{ fontFamily: F.sans, fontSize: 11, color: T.inkMuted }}>{(film.zanry ?? []).join(", ")}</div>
      {/* Platforma */}
      <div style={{ fontFamily: F.mono, fontSize: 11, color: T.inkMuted }}>{film.platforma}</div>
      {/* Stopáž */}
      <div style={{ fontFamily: F.mono, fontSize: 11, color: T.inkMuted }}>{film.stopaz || ""}</div>
      {/* Hodnocení + admin */}
      <div style={{ display: "flex", alignItems: "center", gap: 8, paddingLeft: 16 }}>
        <div>
          <Rating value={film.hodnoceni} />
          {film.doporuceni && <div style={{ fontFamily: F.mono, fontSize: 9, color: T.gold, letterSpacing: "0.1em", marginTop: 3 }}>★ rec</div>}
          {film.filmRoku && <div style={{ fontFamily: F.mono, fontSize: 9, color: T.gold, letterSpacing: "0.1em", marginTop: 2 }}>⭐ film roku</div>}
        </div>
        {isAdmin && <div style={{ display: "flex", gap: 4, marginLeft: "auto" }}>
          <button onClick={() => onEdit(film)} style={{ ...btnSecondary, padding: "3px 8px", fontSize: 10 }}>upravit</button>
          <button onClick={() => onDelete(film.id)} style={{ ...btnDanger, padding: "3px 8px", fontSize: 10 }}>✕</button>
        </div>}
      </div>
    </div>
  );
}

// ─── FilmyFilters ─────────────────────────────────────────────────────────────
function FilmyFilters({ filters, setFilters, filmy }) {
  const f = filters;
  const set = (k, v) => setFilters(prev => ({ ...prev, [k]: v }));
  const toggleArr = (k, v) => set(k, f[k].includes(v) ? f[k].filter(x => x !== v) : [...f[k], v]);

  const usedPlatforms = [...new Set(filmy.map(x => x.platforma).filter(Boolean))].sort();
  const usedZanry = [...new Set(filmy.flatMap(x => x.zanry ?? []))].sort();

  return (
    <div style={{ background: T.elevated, border: `1px solid ${T.border}`, borderBottom: `1px solid ${T.text}`, padding: "14px 16px", marginBottom: 16 }}>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "12px 32px" }}>
        <div>
          <div style={{ fontSize: 10, color: T.muted, textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 6 }}>Hodnocení min.</div>
          <div style={{ display: "flex", gap: 4 }}>
            {[null,5,6,7,8,9].map(v => <FilterPill key={v ?? "vše"} label={v ? `${v}+` : "Vše"} active={f.hodnoceniMin === v} onClick={() => set("hodnoceniMin", v)} />)}
          </div>
        </div>
        <div>
          <div style={{ fontSize: 10, color: T.muted, textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 6 }}>Rok</div>
          <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
            <input value={f.rokOd} onChange={e => set("rokOd", e.target.value)} placeholder="od" style={{ ...inp, width: 60, padding: "4px 8px" }} />
            <span style={{ color: T.muted, fontSize: 12 }}>–</span>
            <input value={f.rokDo} onChange={e => set("rokDo", e.target.value)} placeholder="do" style={{ ...inp, width: 60, padding: "4px 8px" }} />
          </div>
        </div>
        <div>
          <div style={{ fontSize: 10, color: T.muted, textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 6 }}>Příznaky</div>
          <div style={{ display: "flex", gap: 4 }}>
            <FilterPill label="↺ Rewatch" active={f.rewatch === true} onClick={() => set("rewatch", f.rewatch === true ? null : true)} />
            <FilterPill label="CZ film" active={f.ceskyFilm === true} onClick={() => set("ceskyFilm", f.ceskyFilm === true ? null : true)} />
            <FilterPill label="Doporučil bych" active={f.doporuceni === true} onClick={() => set("doporuceni", f.doporuceni === true ? null : true)} />
          </div>
        </div>
        {usedPlatforms.length > 0 && (
          <div style={{ flexBasis: "100%" }}>
            <div style={{ fontSize: 10, color: T.muted, textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 6 }}>Platforma</div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 4 }}>
              {usedPlatforms.map(p => <FilterPill key={p} label={p} active={f.platformy.includes(p)} onClick={() => toggleArr("platformy", p)} />)}
            </div>
          </div>
        )}
        {usedZanry.length > 0 && (
          <div style={{ flexBasis: "100%" }}>
            <div style={{ fontSize: 10, color: T.muted, textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 6 }}>Žánr</div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 4 }}>
              {usedZanry.map(z => <FilterPill key={z} label={z} active={f.zanry.includes(z)} onClick={() => toggleArr("zanry", z)} />)}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── FilmyTab ─────────────────────────────────────────────────────────────────
export function FilmyTab({ filmy, setFilmy, herci, reziseri, isAdmin, userId }) {
  const isMobile = useMobile();
  const [q, setQ] = useState("");
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyFilm);
  const [detail, setDetail] = useState(null);
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState(emptyFilmFilters());
  const [sort, setSort] = useState("datum-desc");
  const filtered = useMemo(() => {
    const f = filters;
    const list = filmy
      .filter(x => !q || x.nazev?.toLowerCase().includes(q.toLowerCase()))
      .filter(x => f.hodnoceniMin == null || (x.hodnoceni ?? 0) >= f.hodnoceniMin)
      .filter(x => !f.platformy.length || f.platformy.includes(x.platforma))
      .filter(x => !f.zanry.length || f.zanry.every(z => (x.zanry ?? []).includes(z)))
      .filter(x => f.rewatch == null || x.rewatch === f.rewatch)
      .filter(x => f.ceskyFilm == null || x.ceskyFilm === f.ceskyFilm)
      .filter(x => f.doporuceni == null || x.doporuceni === f.doporuceni)
      .filter(x => !f.rokOd || (x.rok ?? 0) >= parseInt(f.rokOd))
      .filter(x => !f.rokDo || (x.rok ?? 9999) <= parseInt(f.rokDo))
    list.sort((a, b) => {
      if (sort === "datum-desc") { const d = (b.datum ?? "").localeCompare(a.datum ?? ""); return d !== 0 ? d : (b.id ?? "").localeCompare(a.id ?? ""); }
      if (sort === "datum-asc") { const d = (a.datum ?? "").localeCompare(b.datum ?? ""); return d !== 0 ? d : (b.id ?? "").localeCompare(a.id ?? ""); }
      if (sort === "hodnoceni-desc") return (b.hodnoceni ?? 0) - (a.hodnoceni ?? 0);
      if (sort === "nazev-asc") return (a.nazev ?? "").localeCompare(b.nazev ?? "", "cs");
      if (sort === "rok-desc") return (parseInt(b.rok) || 0) - (parseInt(a.rok) || 0);
      if (sort === "rok-asc") return (parseInt(a.rok) || 0) - (parseInt(b.rok) || 0);
      return 0;
    });
    return list;
  }, [filmy, q, filters, sort]);

  const [page, setPage] = useState(1);

  const [confirm, confirmDialog] = useConfirm();
  const closeModal = () => { setModal(false); setForm(emptyFilm()); setEditing(null); };
  const openAdd = () => { setEditing(null); setForm(emptyFilm()); setModal(true); };
  const openEdit = f => { setEditing(f.id); setForm({ ...f }); setModal(true); };
  const save = async () => {
    if (!form.nazev?.trim()) return;
    if (editing) {
      const { error } = await supabase.from("filmy").update(form).eq("id", form.id);
      if (error) { await confirm("Chyba při ukládání: " + error.message, { alert: true, confirmLabel: "OK" }); return; }
      setFilmy(fs => fs.map(f => f.id === editing ? form : f));
    } else {
      const dup = filmy.find(f => f.nazev?.toLowerCase() === form.nazev.toLowerCase() && String(f.rok) === String(form.rok));
      if (dup && !await confirm(`${dup.nazev}${dup.rok ? ` (${dup.rok})` : ""} už je v databázi. Pokračovat?`, { confirmLabel: "Pokračovat" })) return;
      const { error } = await supabase.from("filmy").insert({ ...form });
      if (error) { await confirm("Chyba při ukládání: " + error.message, { alert: true, confirmLabel: "OK" }); return; }
      setFilmy(fs => [form, ...fs]);
    }
    closeModal();
  };
  const del = async id => {
    if (!await confirm("Smazat záznam?", { detail: "Tato akce je nevratná.", danger: true, confirmLabel: "Smazat" })) return;
    const { error } = await supabase.from("filmy").delete().eq("id", id);
    if (error) { await confirm("Chyba při mazání: " + error.message, { alert: true, confirmLabel: "OK" }); return; }
    setFilmy(fs => fs.filter(f => f.id !== id));
  };
  const activeFilterCount = countActiveFilters(filters);

  return (
    <div>
      {/* Masthead */}
      {!isMobile && (
        <div style={{
          display: "grid", gridTemplateColumns: "1fr auto",
          alignItems: "flex-end", gap: 40,
          paddingBottom: 20, marginBottom: 20,
          borderBottom: `1px solid ${T.border}`,
        }}>
          <div>
            <div style={{ fontFamily: F.mono, fontSize: 11, color: T.muted, letterSpacing: "0.18em", textTransform: "uppercase", marginBottom: 10 }}>Katalog · Filmy</div>
            <h1 style={{ margin: 0, fontFamily: F.sans, fontSize: 32, fontWeight: 700, color: T.text, letterSpacing: "-0.025em", lineHeight: 1 }}>
              Filmy
            </h1>
          </div>
          <div style={{ display: "flex", gap: 32 }}>
            <DashKV label="Celkem" value={filmy.length} />
            <DashKV label="Průměr" value={filmy.filter(f => f.hodnoceni).length ? (filmy.filter(f=>f.hodnoceni).reduce((s,f)=>s+f.hodnoceni,0)/filmy.filter(f=>f.hodnoceni).length).toFixed(1) : "—"} />
            <DashKV label="Ø délka" value={(() => { const s = filmy.filter(f => f.stopaz && parseInt(f.stopaz)); return s.length ? Math.round(s.reduce((a,f)=>a+parseInt(f.stopaz),0)/s.length) : "—"; })()} suffix="min" />
          </div>
        </div>
      )}
      <TabHeader count={filtered.length} onAdd={isAdmin ? openAdd : null} q={q} setQ={v => { setQ(v); setPage(1); }} addLabel="Přidat film" onToggleFilters={() => setShowFilters(v => !v)} activeFilterCount={activeFilterCount} sortOptions={FILM_SORT_OPTS} sort={sort} setSort={v => { setSort(v); setPage(1); }} />
      {showFilters && <FilmyFilters filters={filters} setFilters={v => { setFilters(v); setPage(1); }} filmy={filmy} />}
      {activeFilterCount > 0 && <button onClick={() => { setFilters(emptyFilmFilters()); setPage(1); }} style={{ ...btnSecondary, fontSize: 11, marginBottom: 12, color: T.danger, borderColor: T.danger }}>× Zrušit filtry</button>}
      {filtered.length > 0 ? (
        <>
          <div style={{ border: `1px solid ${T.border}`, overflow: "hidden" }}>
            <FilmTableHeader />
            {filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE).map(f => <FilmCard key={f.id} film={f} herci={herci} reziseri={reziseri} onEdit={openEdit} onDelete={del} onDetail={setDetail} isAdmin={isAdmin} />)}
          </div>
          <Pagination page={page} total={filtered.length} onChange={setPage} />
        </>
      ) : <Empty />}
      {detail && <FilmDetailModal film={detail} filmy={filmy} herci={herci} reziseri={reziseri} onClose={() => setDetail(null)} onEdit={f => { setDetail(null); openEdit(f); }} isAdmin={isAdmin} />}
      <Modal open={modal} title={editing ? "Upravit film" : "Přidat film"} onClose={closeModal} onSave={save} wide>
        <FilmForm data={form} setData={setForm} herci={herci} reziseri={reziseri} />
      </Modal>
      {confirmDialog}
    </div>
  );
}
