import { useState, useMemo } from "react";
import { supabase } from "../lib/supabase";
import { T, F, inp, btnSecondary, btnDanger, useMobile } from "../theme";
import { useSettings } from "../theme";
import { SERIE, STAV_SERIALU, PAGE_SIZE } from "../constants";
import { useEscClose } from "../hooks";
import { fmtDate, uid, today, fetchTmdbData } from "../utils";
import {
  Modal, useConfirm, TextInput, SelectInput,
  GenreSelector, RatingInput, PersonSearch, Rating, Pagination, Empty,
  DashKV, FilterPill, TabHeader,
} from "./primitives";

// ─── emptySerial ──────────────────────────────────────────────────────────────
export const emptySerial = () => ({
  id: uid(), nazev: "", ceskyNazev: "", zanry: [], rok: "", platforma: "",
  serie: [], pocetDilu: "", stav: "Sleduji",
  zacatekSledovani: today(), konecSledovani: "",
  hodnoceni: null, herciIds: [], posterUrl: "",
});

// ─── SERIAL_SORT_OPTS ─────────────────────────────────────────────────────────
const SERIAL_SORT_OPTS = [
  { value: "datum-desc", label: "Datum sledování ↓" },
  { value: "datum-asc", label: "Datum sledování ↑" },
  { value: "hodnoceni-desc", label: "Hodnocení ↓" },
  { value: "nazev-asc", label: "Název A–Z" },
  { value: "rok-desc", label: "Rok výroby ↓" },
  { value: "rok-asc", label: "Rok výroby ↑" },
];

// ─── emptySerialFilters ───────────────────────────────────────────────────────
const emptySerialFilters = () => ({ hodnoceniMin: null, platformy: [], zanry: [], stav: [], rokOd: "", rokDo: "" });

// ─── SerialForm ───────────────────────────────────────────────────────────────
export function SerialForm({ data, setData, herci }) {
  const { platformy } = useSettings();
  const u = (k, v) => setData(d => ({ ...d, [k]: v }));
  const [tmdbLoading, setTmdbLoading] = useState(false);
  const [tmdbCandidates, setTmdbCandidates] = useState([]);
  const nacistZTmdb = async () => {
    setTmdbLoading(true);
    setTmdbCandidates([]);
    const result = await fetchTmdbData(data.nazev, data.rok, "tv");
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
            <div style={{ fontSize: 11, color: T.muted, marginBottom: 6 }}>Nalezeno více výsledků – vyber správný seriál:</div>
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
      <TextInput label="Rok vydání" value={data.rok} onChange={v => u("rok", v)} type="number" placeholder="2024" />
      <SelectInput label="Platforma" value={data.platforma} onChange={v => u("platforma", v)} options={platformy} />
      <TextInput label="Začátek sledování" value={data.zacatekSledovani} onChange={v => u("zacatekSledovani", v)} type="date" />
      <TextInput label="Konec sledování" value={data.konecSledovani} onChange={v => u("konecSledovani", v)} type="date" />
      <div style={{ gridColumn: "1/-1" }}>
        <div style={{ marginBottom: 14 }}>
          <label style={{ fontSize: 10, color: T.muted, textTransform: "uppercase", letterSpacing: "0.1em", display: "block", marginBottom: 4 }}>Série</label>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 5 }}>
            {SERIE.map(s => {
              const val = Array.isArray(data.serie) ? data.serie : (data.serie ? data.serie.split(",").map(x => x.trim()).filter(Boolean) : []);
              const active = val.includes(s);
              const toggle = () => { const next = active ? val.filter(x => x !== s) : [...val, s]; u("serie", next); };
              return (
                <button key={s} onClick={toggle} style={{ padding: "3px 9px", borderRadius: 20, fontSize: 12, cursor: "pointer", border: `1px solid ${active ? T.gold : T.border}`, background: active ? T.gold : "transparent", color: active ? "#0b0b0d" : T.muted, fontWeight: active ? 600 : 400 }}>{s}</button>
              );
            })}
          </div>
        </div>
      </div>
      <TextInput label="Počet dílů" value={data.pocetDilu} onChange={v => u("pocetDilu", v)} type="number" />
      <SelectInput label="Stav" value={data.stav} onChange={v => u("stav", v)} options={STAV_SERIALU} />
      <div style={{ gridColumn: "1/-1" }}>
        <GenreSelector value={data.zanry} onChange={v => u("zanry", v)} />
      </div>
      <div style={{ gridColumn: "1/-1" }}>
        <PersonSearch label="Herci" persons={herci} selected={data.herciIds} onChange={v => u("herciIds", v)} multi />
      </div>
      <div style={{ gridColumn: "1/-1" }}>
        <RatingInput value={data.hodnoceni} onChange={v => u("hodnoceni", v)} />
      </div>
    </div>
  );
}

// ─── SerialTableHeader ────────────────────────────────────────────────────────
const SERIAL_COLS = "80px minmax(0,1fr) 120px 100px 60px 160px";

function SerialTableHeader() {
  const isMobile = useMobile();
  if (isMobile) return null;
  return (
    <div style={{
      display: "grid", gridTemplateColumns: SERIAL_COLS, gap: 12,
      padding: "8px 16px", borderBottom: `1px solid ${T.border}`,
      fontFamily: F.mono, fontSize: 9, color: T.muted,
      letterSpacing: "0.14em", textTransform: "uppercase",
      background: T.surface,
    }}>
      <div>datum</div><div>název</div><div>žánr</div><div>platforma</div><div>série</div><div style={{ paddingLeft: 16 }}>hodnocení</div>
    </div>
  );
}

// ─── SerialDetailModal ────────────────────────────────────────────────────────
export function SerialDetailModal({ serial: initialSerial, serialy, herci, onClose, onEdit, isAdmin }) {
  const [serial, setSerial] = useState(initialSerial);
  const isMobile = useMobile();
  useEscClose(onClose);
  const serialHerci = herci.filter(h => (serial.herciIds ?? []).includes(h.id));
  const ratingColor = serial.hodnoceni >= 9 ? T.green : serial.hodnoceni <= 4 && serial.hodnoceni > 0 ? T.danger : T.text;
  const stavColor = { Dokoukáno: T.green, Sleduji: T.gold, Nedokončeno: T.orange, Plánuji: T.muted };

  const podobne = serialy
    .filter(s => s.id !== serial.id && s.hodnoceni === serial.hodnoceni && (serial.zanry ?? []).some(z => (s.zanry ?? []).includes(z)))
    .sort((a, b) => (b.konecSledovani || b.zacatekSledovani || "").localeCompare(a.konecSledovani || a.zacatekSledovani || ""))
    .slice(0, 8);

  const datumLabel = [
    serial.zacatekSledovani ? fmtDate(serial.zacatekSledovani) : null,
    serial.konecSledovani && serial.konecSledovani !== serial.zacatekSledovani ? fmtDate(serial.konecSledovani) : null,
  ].filter(Boolean).join(" → ");

  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.75)", display: "flex", alignItems: isMobile ? "flex-end" : "center", justifyContent: "center", zIndex: 1000, padding: isMobile ? 0 : 24 }}
      onClick={e => e.target === e.currentTarget && onClose()}>
      <div style={{ background: T.bg, width: "100%", maxWidth: 820, height: isMobile ? "92vh" : "auto", maxHeight: "92vh", display: "flex", flexDirection: "column" }}>
        {/* Masthead */}
        <div style={{ padding: isMobile ? "16px 16px 12px" : "28px 36px 20px", borderBottom: `1px solid ${T.border}`, flexShrink: 0 }}>
          <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : "1fr auto", gap: 24, alignItems: "flex-end" }}>
            <div>
              <h2 style={{ margin: 0, fontFamily: F.sans, fontSize: isMobile ? 24 : 42, fontWeight: 700, color: T.text, letterSpacing: "-0.025em", lineHeight: 1.1 }}>
                {serial.nazev}
              </h2>
              {serial.ceskyNazev && <div style={{ fontFamily: F.sans, fontSize: 14, color: T.muted, fontStyle: "italic", marginTop: 6 }}>({serial.ceskyNazev})</div>}
            </div>
            {!isMobile && serial.hodnoceni && (
              <div style={{ textAlign: "right" }}>
                <div style={{ fontFamily: F.mono, fontSize: 10, color: T.muted, letterSpacing: "0.12em", textTransform: "uppercase", marginBottom: 4 }}>hodnocení</div>
                <div style={{ fontFamily: F.display, fontSize: 96, fontWeight: 500, color: ratingColor, letterSpacing: "-0.06em", lineHeight: 0.85 }}>
                  {serial.hodnoceni}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Body */}
        <div style={{ overflowY: "auto", flex: 1, padding: isMobile ? "12px 16px" : "24px 36px", WebkitOverflowScrolling: "touch" }}>
          <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : "220px 1fr", gap: isMobile ? 20 : 36 }}>
            {/* LEFT — metadata + obsazení */}
            <div>
              <div style={{ fontFamily: F.mono, fontSize: 10, color: T.muted, letterSpacing: "0.12em", textTransform: "uppercase", paddingBottom: 6, borderBottom: `1px solid ${T.text}`, marginBottom: 10 }}>Informace</div>
              {[
                ["sledováno", datumLabel || null],
                ["rok výroby", serial.rok],
                ["platforma", serial.platforma],
                ["žánr", (serial.zanry ?? []).join(", ") || null],
                ["stav", serial.stav],
                ["série", Array.isArray(serial.serie) && serial.serie.length > 0 ? serial.serie.join(", ") : (serial.serie || null)],
                ["dílů", serial.pocetDilu || null],
              ].filter(([, v]) => v).map(([k, v]) => (
                <div key={k} style={{ display: "grid", gridTemplateColumns: "80px 1fr", gap: 8, padding: "5px 0", borderBottom: `1px solid ${T.border}`, fontFamily: F.mono, fontSize: 11, alignItems: "baseline" }}>
                  <span style={{ color: T.muted }}>{k}</span>
                  <span style={{ color: k === "stav" ? (stavColor[v] ?? T.text) : T.text }}>{v}</span>
                </div>
              ))}
              {serialHerci.length > 0 && (
                <div style={{ marginTop: 20 }}>
                  <div style={{ fontFamily: F.mono, fontSize: 10, color: T.muted, letterSpacing: "0.12em", textTransform: "uppercase", paddingBottom: 6, borderBottom: `1px solid ${T.text}`, marginBottom: 10 }}>Obsazení</div>
                  {serialHerci.map((h, i) => (
                    <div key={h.id} style={{ padding: "6px 0", borderBottom: i < serialHerci.length - 1 ? `1px solid ${T.border}` : "none", fontFamily: F.display, fontSize: 14, fontWeight: 500, color: T.text, letterSpacing: "-0.01em" }}>{h.jmeno}</div>
                  ))}
                </div>
              )}
              {serial.poznamka && (
                <div style={{ marginTop: 20 }}>
                  <div style={{ fontFamily: F.mono, fontSize: 10, color: T.muted, letterSpacing: "0.12em", textTransform: "uppercase", paddingBottom: 6, borderBottom: `1px solid ${T.text}`, marginBottom: 10 }}>Poznámka</div>
                  <p style={{ margin: 0, fontSize: 13, color: T.text, lineHeight: 1.55, fontFamily: F.sans }}>{serial.poznamka}</p>
                </div>
              )}
            </div>

            {/* RIGHT — stejný žánr + hodnocení */}
            <div>
              <div style={{ fontFamily: F.mono, fontSize: 10, color: T.muted, letterSpacing: "0.12em", textTransform: "uppercase", paddingBottom: 6, borderBottom: `1px solid ${T.text}`, marginBottom: 10 }}>
                Žánr · hodnocení {serial.hodnoceni ?? "—"}
              </div>
              {podobne.length === 0 && <div style={{ fontFamily: F.mono, fontSize: 11, color: T.muted }}>Žádné záznamy.</div>}
              {podobne.map((s, i) => (
                <div key={s.id} onClick={() => setSerial(s)} style={{ display: "grid", gridTemplateColumns: "1fr 36px 36px", gap: 8, padding: "8px 0", borderBottom: i < podobne.length - 1 ? `1px solid ${T.border}` : "none", alignItems: "baseline", cursor: "pointer" }}
                  onMouseEnter={e => e.currentTarget.style.background = T.elevated}
                  onMouseLeave={e => e.currentTarget.style.background = "transparent"}>
                  <span style={{ fontFamily: F.display, fontSize: 14, fontWeight: 500, color: T.gold, letterSpacing: "-0.01em" }}>{s.nazev}</span>
                  <span style={{ fontFamily: F.mono, fontSize: 10, color: T.muted, textAlign: "right" }}>{s.rok}</span>
                  <span style={{ fontFamily: F.display, fontSize: 15, fontWeight: 500, color: s.hodnoceni >= 9 ? T.green : s.hodnoceni <= 4 && s.hodnoceni ? T.danger : T.text, textAlign: "right" }}>{s.hodnoceni ?? "—"}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div style={{ padding: isMobile ? "10px 16px" : "12px 36px", borderTop: `1px solid ${T.border}`, display: "flex", justifyContent: "flex-end", gap: 8, flexShrink: 0 }}>
          {isAdmin && <button onClick={() => { onClose(); onEdit(serial); }} style={{ ...btnSecondary, fontFamily: F.mono, fontSize: 11 }}>Upravit</button>}
          <button onClick={onClose} style={{ ...btnSecondary, fontFamily: F.mono, fontSize: 11 }}>Zavřít</button>
        </div>
      </div>
    </div>
  );
}

// ─── SerialCard ───────────────────────────────────────────────────────────────
function SerialCard({ serial, herci, onEdit, onDelete, onDetail, isAdmin }) {
  const isMobile = useMobile();
  const [hover, setHover] = useState(false);
  const stavColor = { Dokoukáno: T.green, Sleduji: T.gold, Nedokončeno: T.orange, Plánuji: "#95a5a6" };
  const serialHerci = herci.filter(h => (serial.herciIds ?? []).includes(h.id));
  const ratingColor = serial.hodnoceni >= 8 ? T.green : serial.hodnoceni <= 4 && serial.hodnoceni > 0 ? T.danger : T.text;
  const rowHighlight = serial.hodnoceni >= 8 ? T.green + "22" : serial.hodnoceni <= 4 && serial.hodnoceni > 0 ? T.danger + "22" : null;

  if (isMobile) {
    return (
      <div style={{ background: T.surface, border: `1px solid ${T.border}`, borderRadius: 8, padding: "13px 16px", marginBottom: 8, display: "flex", justifyContent: "space-between", alignItems: "flex-start", transition: "border-color 0.15s", borderColor: hover ? T.borderHover : T.border, ...(rowHighlight ? { background: rowHighlight } : {}) }}
        onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}>
        <div style={{ flexShrink: 0, marginRight: 12, minWidth: 38 }}>
          {serial.zacatekSledovani && <div style={{ fontSize: 13, fontWeight: 500, color: T.gold, lineHeight: 1, fontFamily: F.mono }}>{fmtDate(serial.zacatekSledovani).slice(0, 5)}</div>}
          {serial.zacatekSledovani && <div style={{ fontSize: 10, color: T.inkMuted, marginTop: 2, fontFamily: F.mono }}>{fmtDate(serial.zacatekSledovani).slice(6)}</div>}
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: "flex", alignItems: "baseline", gap: 6, marginBottom: 2 }}>
            <span onClick={() => onDetail && onDetail(serial)} style={{ fontSize: 14, fontWeight: 500, color: T.text, fontFamily: F.display, cursor: "pointer" }} onMouseEnter={e => e.target.style.color=T.gold} onMouseLeave={e => e.target.style.color=T.text}>{serial.nazev}</span>
            {serial.rok && <span style={{ color: T.inkMuted, fontSize: 10, fontFamily: F.mono }}>{serial.rok}</span>}
          </div>
          {serial.ceskyNazev && <div style={{ fontSize: 11, color: T.inkMuted, fontStyle: "italic", marginBottom: 3 }}>({serial.ceskyNazev})</div>}
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap", alignItems: "center" }}>
            {serial.platforma && <span style={{ fontFamily: F.mono, fontSize: 10, color: T.inkMuted }}>{serial.platforma}</span>}
            {serial.stav && <span style={{ fontFamily: F.mono, fontSize: 10, color: stavColor[serial.stav] ?? T.inkMuted }}>{serial.stav}</span>}
            {(serial.zanry ?? []).length > 0 && <span style={{ fontSize: 11, color: T.inkMuted }}>{serial.zanry.join(", ")}</span>}
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 6, marginLeft: 10, flexShrink: 0 }}>
          {serial.hodnoceni && <span style={{ fontFamily: F.display, fontSize: 18, fontWeight: 500, color: ratingColor, lineHeight: 1 }}>{serial.hodnoceni}</span>}
          <div style={{ display: "flex", gap: 4 }}>
            {isAdmin && <button onClick={() => onEdit(serial)} style={btnSecondary}>Upravit</button>}
            {isAdmin && <button onClick={() => onDelete(serial.id)} style={btnDanger}>✕</button>}
          </div>
        </div>
      </div>
    );
  }

  const accentBorderS = serial.hodnoceni >= 8 ? T.green : serial.hodnoceni <= 4 && serial.hodnoceni > 0 ? T.danger : "transparent";

  return (
    <div style={{
      display: "grid", gridTemplateColumns: SERIAL_COLS, gap: 12,
      padding: "12px 16px 12px 13px", alignItems: "center",
      borderBottom: `1px solid ${T.border}`,
      borderLeft: `3px solid ${accentBorderS}`,
      background: hover ? T.elevated : rowHighlight ?? T.surface,
      transition: "background 0.1s",
      cursor: "default",
    }}
      onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}>
      {/* Datum */}
      <div style={{ fontFamily: F.mono, fontSize: 11, color: T.inkMuted }}>
        {serial.zacatekSledovani ? fmtDate(serial.zacatekSledovani) : "—"}
        {serial.konecSledovani && serial.konecSledovani !== serial.zacatekSledovani && (
          <div>→ {fmtDate(serial.konecSledovani)}</div>
        )}
      </div>
      {/* Název */}
      <div>
        <div style={{ display: "flex", alignItems: "baseline", gap: 8, flexWrap: "wrap" }}>
          <span onClick={() => onDetail && onDetail(serial)}
            style={{ fontFamily: F.display, fontSize: 15, fontWeight: 500, color: T.text, letterSpacing: "-0.02em", cursor: "pointer" }}
            onMouseEnter={e => e.target.style.color=T.gold} onMouseLeave={e => e.target.style.color=T.text}>{serial.nazev}</span>
          {serial.rok && <span style={{ fontFamily: F.mono, fontSize: 10, color: T.inkMuted }}>{serial.rok}</span>}
          {serial.rewatch && <span style={{ fontFamily: F.mono, fontSize: 9, color: T.inkMuted, letterSpacing: "0.1em" }}>Rewatch</span>}
        </div>
        {serial.ceskyNazev && <div style={{ fontFamily: F.sans, fontSize: 11, color: T.inkMuted, fontStyle: "italic", marginTop: 1 }}>({serial.ceskyNazev})</div>}
        {serialHerci.length > 0 && (
          <div style={{ fontFamily: F.mono, fontSize: 10, color: T.inkMuted, marginTop: 3, letterSpacing: "0.02em" }}>
            {serialHerci.map(h => h.jmeno).join(", ")}
          </div>
        )}
      </div>
      {/* Žánr */}
      <div style={{ fontFamily: F.sans, fontSize: 11, color: T.inkMuted }}>{(serial.zanry ?? []).join(", ")}</div>
      {/* Platforma */}
      <div style={{ fontFamily: F.mono, fontSize: 11, color: T.inkMuted }}>{serial.platforma}</div>
      {/* Série */}
      <div style={{ fontFamily: F.mono, fontSize: 11, color: T.inkMuted }}>
        {serial.serie && (Array.isArray(serial.serie) ? serial.serie.length > 0 : serial.serie)
          ? (Array.isArray(serial.serie) ? serial.serie.join(", ") : serial.serie)
          : ""}
        {serial.pocetDilu ? <div style={{ fontSize: 10 }}>{serial.pocetDilu} dílů</div> : null}
      </div>
      {/* Hodnocení + stav + admin */}
      <div style={{ display: "flex", alignItems: "center", gap: 8, paddingLeft: 16 }}>
        <div>
          <Rating value={serial.hodnoceni} />
          {serial.stav && <div style={{ fontFamily: F.mono, fontSize: 9, color: stavColor[serial.stav] ?? T.muted, letterSpacing: "0.1em", marginTop: 3 }}>{serial.stav}</div>}
        </div>
        {isAdmin && <div style={{ display: "flex", gap: 4, marginLeft: "auto" }}>
          <button onClick={() => onEdit(serial)} style={{ ...btnSecondary, padding: "3px 8px", fontSize: 10 }}>upravit</button>
          <button onClick={() => onDelete(serial.id)} style={{ ...btnDanger, padding: "3px 8px", fontSize: 10 }}>✕</button>
        </div>}
      </div>
    </div>
  );
}

// ─── SerialyFilters ───────────────────────────────────────────────────────────
function SerialyFilters({ filters, setFilters, serialy }) {
  const f = filters;
  const set = (k, v) => setFilters(prev => ({ ...prev, [k]: v }));
  const toggleArr = (k, v) => set(k, f[k].includes(v) ? f[k].filter(x => x !== v) : [...f[k], v]);

  const usedPlatforms = [...new Set(serialy.map(x => x.platforma).filter(Boolean))].sort();
  const usedZanry = [...new Set(serialy.flatMap(x => x.zanry ?? []))].sort();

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
          <div style={{ fontSize: 10, color: T.muted, textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 6 }}>Stav</div>
          <div style={{ display: "flex", gap: 4 }}>
            {STAV_SERIALU.map(s => <FilterPill key={s} label={s} active={f.stav.includes(s)} onClick={() => toggleArr("stav", s)} />)}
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

// ─── SerialyTab ───────────────────────────────────────────────────────────────
export function SerialyTab({ serialy, setSerialy, herci, isAdmin, userId }) {
  const isMobile = useMobile();
  const [q, setQ] = useState("");
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptySerial);
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState(emptySerialFilters());
  const [sort, setSort] = useState("datum-desc");
  const [detail, setDetail] = useState(null);
  const filtered = useMemo(() => {
    const f = filters;
    const list = serialy
      .filter(x => !q || x.nazev?.toLowerCase().includes(q.toLowerCase()))
      .filter(x => f.hodnoceniMin == null || (x.hodnoceni ?? 0) >= f.hodnoceniMin)
      .filter(x => !f.platformy.length || f.platformy.includes(x.platforma))
      .filter(x => !f.zanry.length || f.zanry.every(z => (x.zanry ?? []).includes(z)))
      .filter(x => !f.stav.length || f.stav.includes(x.stav))
      .filter(x => !f.rokOd || (x.rok ?? 0) >= parseInt(f.rokOd))
      .filter(x => !f.rokDo || (x.rok ?? 9999) <= parseInt(f.rokDo))
    list.sort((a, b) => {
      if (sort === "datum-desc") { const da = b.konecSledovani||b.zacatekSledovani||""; const db = a.konecSledovani||a.zacatekSledovani||""; const d = da.localeCompare(db); return d !== 0 ? d : (b.id ?? "").localeCompare(a.id ?? ""); }
      if (sort === "datum-asc") { const da = a.konecSledovani||a.zacatekSledovani||""; const db = b.konecSledovani||b.zacatekSledovani||""; const d = da.localeCompare(db); return d !== 0 ? d : (b.id ?? "").localeCompare(a.id ?? ""); }
      if (sort === "hodnoceni-desc") return (b.hodnoceni ?? 0) - (a.hodnoceni ?? 0);
      if (sort === "nazev-asc") return (a.nazev ?? "").localeCompare(b.nazev ?? "", "cs");
      if (sort === "rok-desc") return (parseInt(b.rok) || 0) - (parseInt(a.rok) || 0);
      if (sort === "rok-asc") return (parseInt(a.rok) || 0) - (parseInt(b.rok) || 0);
      return 0;
    });
    return list;
  }, [serialy, q, filters, sort]);

  const [page, setPage] = useState(1);

  const [confirm, confirmDialog] = useConfirm();
  const closeModal = () => { setModal(false); setForm(emptySerial()); setEditing(null); };
  const openAdd = () => { setEditing(null); setForm(emptySerial()); setModal(true); };
  const openEdit = s => { setEditing(s.id); setForm({ ...s }); setModal(true); };
  const save = async () => {
    if (!form.nazev?.trim()) return;
    if (editing) {
      const { error } = await supabase.from("serialy").update(form).eq("id", form.id);
      if (error) { await confirm("Chyba při ukládání: " + error.message, { alert: true, confirmLabel: "OK" }); return; }
      setSerialy(ss => ss.map(s => s.id === editing ? form : s));
    } else {
      const dup = serialy.find(s => s.nazev?.toLowerCase() === form.nazev.toLowerCase() && String(s.rok) === String(form.rok));
      if (dup && !await confirm(`${dup.nazev}${dup.rok ? ` (${dup.rok})` : ""} už je v databázi. Pokračovat?`, { confirmLabel: "Pokračovat" })) return;
      const { error } = await supabase.from("serialy").insert({ ...form });
      if (error) { await confirm("Chyba při ukládání: " + error.message, { alert: true, confirmLabel: "OK" }); return; }
      setSerialy(ss => [form, ...ss]);
    }
    closeModal();
  };
  const del = async id => {
    if (!await confirm("Smazat záznam?", { detail: "Tato akce je nevratná.", danger: true, confirmLabel: "Smazat" })) return;
    const { error } = await supabase.from("serialy").delete().eq("id", id);
    if (error) { await confirm("Chyba při mazání: " + error.message, { alert: true, confirmLabel: "OK" }); return; }
    setSerialy(ss => ss.filter(s => s.id !== id));
  };
  const activeFilterCount = [
    filters.hodnoceniMin != null,
    filters.platformy?.length > 0,
    filters.zanry?.length > 0,
    filters.stav?.length > 0,
    filters.rokOd,
    filters.rokDo,
  ].filter(Boolean).length;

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
            <div style={{ fontFamily: F.mono, fontSize: 11, color: T.muted, letterSpacing: "0.18em", textTransform: "uppercase", marginBottom: 10 }}>Katalog · Seriály</div>
            <h1 style={{ margin: 0, fontFamily: F.sans, fontSize: 32, fontWeight: 700, color: T.text, letterSpacing: "-0.025em", lineHeight: 1 }}>
              Seriály
            </h1>
          </div>
          <div style={{ display: "flex", gap: 32 }}>
            <DashKV label="Celkem" value={serialy.length} />
            <DashKV label="Aktivně" value={serialy.filter(s => s.stav === "Sleduji").length} />
            <DashKV label="Dokončeno" value={serialy.filter(s => s.stav === "Dokoukáno").length} />
          </div>
        </div>
      )}
      <TabHeader count={filtered.length} onAdd={isAdmin ? openAdd : null} q={q} setQ={v => { setQ(v); setPage(1); }} addLabel="Přidat seriál" onToggleFilters={() => setShowFilters(v => !v)} activeFilterCount={activeFilterCount} sortOptions={SERIAL_SORT_OPTS} sort={sort} setSort={v => { setSort(v); setPage(1); }} />
      {showFilters && <SerialyFilters filters={filters} setFilters={v => { setFilters(v); setPage(1); }} serialy={serialy} />}
      {activeFilterCount > 0 && <button onClick={() => { setFilters(emptySerialFilters()); setPage(1); }} style={{ ...btnSecondary, fontSize: 11, marginBottom: 12, color: T.danger, borderColor: T.danger }}>× Zrušit filtry</button>}
      {filtered.length > 0 ? (
        <>
          <div style={{ border: `1px solid ${T.border}`, overflow: "hidden" }}>
            <SerialTableHeader />
            {filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE).map(s => <SerialCard key={s.id} serial={s} herci={herci} onEdit={openEdit} onDelete={del} onDetail={setDetail} isAdmin={isAdmin} />)}
          </div>
          <Pagination page={page} total={filtered.length} onChange={setPage} />
        </>
      ) : <Empty />}
      <Modal open={modal} title={editing ? "Upravit seriál" : "Přidat seriál"} onClose={closeModal} onSave={save} wide>
        <SerialForm data={form} setData={setForm} herci={herci} />
      </Modal>
      {detail && <SerialDetailModal serial={detail} serialy={serialy} herci={herci} onClose={() => setDetail(null)} onEdit={s => { setDetail(null); openEdit(s); }} isAdmin={isAdmin} />}
      {confirmDialog}
    </div>
  );
}
