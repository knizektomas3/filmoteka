import { useState, useEffect, useRef, useMemo, useCallback } from "react";
import { T, F, inp, btnPrimary, btnSecondary, btnDanger, cardStyle, useMobile } from "../theme";
import { ZANRY, PAGE_SIZE } from "../constants";
import { useEscClose } from "../hooks";

// ─── useConfirm ───────────────────────────────────────────────────────────────
export function useConfirm() {
  const [state, setState] = useState(null);
  const confirm = useCallback((message, opts = {}) => new Promise(resolve => setState({ message, opts, resolve })), []);
  const dialog = state ? (
    <ConfirmDialog
      message={state.message}
      detail={state.opts.detail}
      confirmLabel={state.opts.confirmLabel || "Potvrdit"}
      danger={state.opts.danger}
      alert={state.opts.alert}
      onConfirm={() => { state.resolve(true); setState(null); }}
      onCancel={() => { state.resolve(false); setState(null); }}
    />
  ) : null;
  return [confirm, dialog];
}

// ─── Modal ────────────────────────────────────────────────────────────────────
export function Modal({ open, title, onClose, onSave, children, wide }) {
  const isMobile = useMobile();
  useEscClose(onClose);
  if (!open) return null;
  return (
    <div style={{
      position: "fixed", inset: 0, background: "rgba(0,0,0,0.8)",
      display: "flex", alignItems: isMobile ? "flex-end" : "center", justifyContent: "center",
      zIndex: 1000, padding: isMobile ? 0 : 20,
    }}>
      <div style={{
        background: T.surface, border: `1px solid ${T.border}`,
        borderRadius: isMobile ? "12px 12px 0 0" : 12,
        width: isMobile ? "100%" : (wide ? 740 : 520),
        maxWidth: "100%", maxHeight: isMobile ? "92vh" : "92vh",
        display: "flex", flexDirection: "column",
      }}>
        <div style={{
          padding: "14px 20px", borderBottom: `1px solid ${T.border}`,
          display: "flex", justifyContent: "space-between", alignItems: "center",
        }}>
          <span style={{ fontSize: 14, fontWeight: 600, color: T.text, fontFamily: F.display, letterSpacing: "0.04em" }}>{title}</span>
          <button onClick={onClose} style={{ background: "none", border: "none", color: T.muted, cursor: "pointer", fontSize: 20, lineHeight: 1, padding: "0 4px" }}>×</button>
        </div>
        <div style={{ padding: "18px 20px", overflowY: "auto", flex: 1 }}>{children}</div>
        <div style={{ padding: "12px 20px", borderTop: `1px solid ${T.border}`, display: "flex", justifyContent: "flex-end", gap: 8 }}>
          <button onClick={onClose} style={btnSecondary}>Zrušit</button>
          <button onClick={onSave} style={btnPrimary}>Uložit</button>
        </div>
      </div>
    </div>
  );
}

// ─── ConfirmDialog ────────────────────────────────────────────────────────────
export function ConfirmDialog({ message, detail, confirmLabel = "Potvrdit", danger = false, alert = false, onConfirm, onCancel }) {
  useEscClose(alert ? onConfirm : onCancel);
  const accentColor = (danger || alert) ? T.danger : T.gold;
  const IconSvg = danger ? (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
      <path d="M9 7h2v5H9V7zm0 6h2v2H9v-2z" fill={accentColor}/>
      <path d="M10 2L1 17h18L10 2z" stroke={accentColor} strokeWidth="1.5" strokeLinejoin="round" fill="none"/>
    </svg>
  ) : alert ? (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
      <circle cx="10" cy="10" r="8.5" stroke={accentColor} strokeWidth="1.5"/>
      <path d="M7 7l6 6M13 7l-6 6" stroke={accentColor} strokeWidth="1.5" strokeLinecap="round"/>
    </svg>
  ) : (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
      <circle cx="10" cy="10" r="8.5" stroke={accentColor} strokeWidth="1.5"/>
      <path d="M10 9v5" stroke={accentColor} strokeWidth="1.5" strokeLinecap="round"/>
      <circle cx="10" cy="6.5" r="1" fill={accentColor}/>
    </svg>
  );
  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.85)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 2000, padding: 20 }}>
      <div style={{ background: T.surface, border: `1px solid ${T.border}`, borderRadius: 10, width: 400, maxWidth: "100%", boxShadow: "0 32px 80px rgba(0,0,0,0.6)" }}>
        <div style={{ padding: "28px 28px 24px", display: "flex", gap: 18, alignItems: "flex-start" }}>
          <div style={{ flexShrink: 0, width: 40, height: 40, borderRadius: "50%", background: accentColor + "18", display: "flex", alignItems: "center", justifyContent: "center", marginTop: 1 }}>
            {IconSvg}
          </div>
          <div>
            <div style={{ fontSize: 15, fontWeight: 700, color: T.text, fontFamily: F.display, letterSpacing: "-0.01em", lineHeight: 1.35 }}>{message}</div>
            {detail && <div style={{ fontSize: 13, color: T.muted, marginTop: 7, lineHeight: 1.6 }}>{detail}</div>}
          </div>
        </div>
        <div style={{ padding: "14px 28px", borderTop: `1px solid ${T.border}`, display: "flex", justifyContent: "flex-end", gap: 8 }}>
          {!alert && <button onClick={onCancel} style={btnSecondary}>Zrušit</button>}
          <button onClick={onConfirm} style={danger ? { ...btnPrimary, background: T.danger, borderColor: T.danger } : btnPrimary}>{confirmLabel}</button>
        </div>
      </div>
    </div>
  );
}

// ─── Field / TextInput / SelectInput / CheckInput ─────────────────────────────
export function Field({ label, children }) {
  return (
    <div style={{ marginBottom: 14 }}>
      <label style={{ fontSize: 10, color: T.muted, textTransform: "uppercase", letterSpacing: "0.1em", display: "block", marginBottom: 4 }}>{label}</label>
      {children}
    </div>
  );
}
export function TextInput({ label, value, onChange, placeholder, type = "text" }) {
  return (
    <Field label={label}>
      <input type={type} value={value ?? ""} onChange={e => onChange(e.target.value)} placeholder={placeholder} style={inp} />
    </Field>
  );
}
export function SelectInput({ label, value, onChange, options, placeholder }) {
  return (
    <Field label={label}>
      <select value={value ?? ""} onChange={e => onChange(e.target.value)} style={{ ...inp, cursor: "pointer" }}>
        <option value="" style={{ background: T.elevated, color: T.text }}>{placeholder ?? "Vyberte..."}</option>
        {options.map(o => <option key={o} value={o} style={{ background: T.elevated, color: T.text }}>{o}</option>)}
      </select>
    </Field>
  );
}
export function CheckInput({ label, checked, onChange }) {
  return (
    <label style={{ display: "flex", alignItems: "center", gap: 7, cursor: "pointer", marginBottom: 6 }}>
      <input type="checkbox" checked={!!checked} onChange={e => onChange(e.target.checked)} style={{ accentColor: T.gold, width: 13, height: 13 }} />
      <span style={{ fontSize: 13, color: T.text }}>{label}</span>
    </label>
  );
}

// ─── GenreSelector ────────────────────────────────────────────────────────────
export function GenreSelector({ value = [], onChange }) {
  const toggle = g => onChange(value.includes(g) ? value.filter(x => x !== g) : [...value, g]);
  return (
    <Field label="Žánry">
      <div style={{ display: "flex", flexWrap: "wrap", gap: 5 }}>
        {ZANRY.map(g => (
          <button key={g} onClick={() => toggle(g)} style={{
            padding: "3px 9px", borderRadius: 20, fontSize: 12, cursor: "pointer",
            border: `1px solid ${value.includes(g) ? T.gold : T.border}`,
            background: value.includes(g) ? T.gold : "transparent",
            color: value.includes(g) ? T.bg : T.muted,
            fontWeight: value.includes(g) ? 600 : 400,
          }}>{g}</button>
        ))}
      </div>
    </Field>
  );
}

// ─── RatingInput ──────────────────────────────────────────────────────────────
export function RatingInput({ value, onChange }) {
  const colors = [null, "#e74c3c","#e74c3c","#e67e22","#e67e22","#e67e22","#f1c40f","#f1c40f","#2ecc71","#2ecc71","#27ae60"];
  return (
    <Field label="Hodnocení">
      <div style={{ display: "flex", gap: 4, alignItems: "center" }}>
        {[1,2,3,4,5,6,7,8,9,10].map(n => {
          const active = n <= (value ?? 0);
          const c = colors[value] ?? T.gold;
          return (
            <button key={n} onClick={() => onChange(n === value ? null : n)} style={{
              width: 28, height: 28, borderRadius: 4,
              border: `1px solid ${active ? c : T.border}`,
              background: active ? c + "33" : "transparent",
              color: active ? c : T.muted,
              cursor: "pointer", fontSize: 12, fontWeight: 600,
            }}>{n}</button>
          );
        })}
        {value && <button onClick={() => onChange(null)} style={{ ...btnSecondary, padding: "3px 8px", marginLeft: 4, fontSize: 11 }}>✕ Smazat</button>}
      </div>
    </Field>
  );
}

// ─── PersonSearch ─────────────────────────────────────────────────────────────
export function PersonSearch({ label, persons, selected, onChange, multi = false }) {
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const ref = useRef();

  useEffect(() => {
    const h = e => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, []);

  const selectedArr = multi ? (selected ?? []) : (selected ? [selected] : []);
  const selectedPersons = persons.filter(p => selectedArr.includes(p.id));

  const filtered = useMemo(() =>
    persons.filter(p =>
      p.jmeno.toLowerCase().includes(q.toLowerCase()) && !selectedArr.includes(p.id)
    ).slice(0, 10),
    [persons, q, selectedArr]
  );

  const add = id => {
    if (multi) onChange([...selectedArr, id]);
    else onChange(id);
    setQ("");
    if (!multi) setOpen(false);
  };
  const remove = id => {
    if (multi) onChange(selectedArr.filter(x => x !== id));
    else onChange(null);
  };

  return (
    <Field label={label}>
      <div ref={ref} style={{ position: "relative" }}>
        {selectedPersons.length > 0 && (
          <div style={{ display: "flex", flexWrap: "wrap", gap: 4, marginBottom: 6 }}>
            {selectedPersons.map(p => (
              <span key={p.id} style={{
                background: T.elevated, border: `1px solid ${T.border}`,
                padding: "3px 8px", borderRadius: 3, fontSize: 12, color: T.text,
                display: "flex", alignItems: "center", gap: 5,
              }}>
                {p.jmeno}
                <button onClick={() => remove(p.id)} style={{ background: "none", border: "none", cursor: "pointer", color: T.muted, padding: 0, fontSize: 14, lineHeight: 1 }}>×</button>
              </span>
            ))}
          </div>
        )}
        <input
          value={q}
          onChange={e => { setQ(e.target.value); setOpen(true); }}
          onFocus={() => setOpen(true)}
          placeholder="Vyhledat..."
          style={inp}
        />
        {open && filtered.length > 0 && (
          <div style={{
            position: "absolute", top: "calc(100% + 2px)", left: 0, right: 0,
            background: T.elevated, border: `1px solid ${T.border}`,
            borderRadius: 4, zIndex: 300, maxHeight: 210, overflowY: "auto",
            boxShadow: "0 8px 24px rgba(0,0,0,0.5)",
          }}>
            {filtered.map(p => (
              <div key={p.id} onClick={() => add(p.id)} style={{
                padding: "8px 12px", cursor: "pointer", fontSize: 13, color: T.text,
                display: "flex", gap: 8, alignItems: "center",
              }}
                onMouseEnter={e => e.currentTarget.style.background = T.surface}
                onMouseLeave={e => e.currentTarget.style.background = "transparent"}
              >
                <span>{p.jmeno}</span>
                {p.narodnost && <span style={{ color: T.muted, fontSize: 11 }}>{p.narodnost}</span>}
                {p.rokNarozeni && <span style={{ color: T.muted, fontSize: 11 }}>*{p.rokNarozeni}</span>}
              </div>
            ))}
          </div>
        )}
        {open && q && filtered.length === 0 && (
          <div style={{
            position: "absolute", top: "calc(100% + 2px)", left: 0, right: 0,
            background: T.elevated, border: `1px solid ${T.border}`,
            borderRadius: 4, zIndex: 300, padding: "10px 12px",
            fontSize: 12, color: T.muted,
          }}>
            Nenalezeno — osobu přidej v záložce Herci / Režiséři
          </div>
        )}
      </div>
    </Field>
  );
}

// ─── Badge / Rating / TagList ─────────────────────────────────────────────────
export function Badge({ children, color }) {
  return (
    <span style={{
      padding: "2px 7px", borderRadius: 3, fontSize: 10, fontWeight: 600,
      background: color + "22", color, border: `1px solid ${color}44`,
      letterSpacing: "0.04em", textTransform: "uppercase",
    }}>{children}</span>
  );
}

export function Rating({ value }) {
  if (!value) return <span style={{ color: T.muted, fontSize: 12 }}>—</span>;
  const color = value >= 8 ? T.green : value >= 6 ? T.inkSoft : value >= 4 ? T.orange : T.danger;
  return (
    <span style={{ fontSize: 16, fontWeight: 700, color, fontFamily: F.display }}>
      {value}<span style={{ fontSize: 10, color: T.muted, fontFamily: "inherit" }}>/10</span>
    </span>
  );
}

export function TagList({ items }) {
  if (!items?.length) return null;
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 3 }}>
      {items.map(g => (
        <span key={g} style={{ fontSize: 10, color: T.muted, background: T.elevated, padding: "1px 6px", borderRadius: 2, border: `1px solid ${T.border}` }}>{g}</span>
      ))}
    </div>
  );
}

// ─── Pagination ───────────────────────────────────────────────────────────────
export function Pagination({ page, total, onChange }) {
  const totalPages = Math.ceil(total / PAGE_SIZE);
  const isMobile = useMobile();
  if (totalPages <= 1) return null;

  const getPages = () => {
    if (totalPages <= 7) return Array.from({ length: totalPages }, (_, i) => i + 1);
    if (page <= 4) return [1, 2, 3, 4, 5, "…", totalPages];
    if (page >= totalPages - 3) return [1, "…", totalPages - 4, totalPages - 3, totalPages - 2, totalPages - 1, totalPages];
    return [1, "…", page - 1, page, page + 1, "…", totalPages];
  };

  const go = (p) => { onChange(p); window.scrollTo({ top: 0, behavior: "smooth" }); };

  const base = {
    display: "flex", alignItems: "center", justifyContent: "center",
    borderRadius: 4, border: `1px solid ${T.border}`,
    background: "transparent", color: T.muted, cursor: "pointer",
    fontSize: 12, fontWeight: 500, userSelect: "none",
    transition: "background 0.12s, color 0.12s, border-color 0.12s",
    minWidth: isMobile ? 34 : 36, height: isMobile ? 34 : 36, padding: "0 6px",
  };
  const activeStyle = { ...base, background: T.gold, color: "#0f0e0c", border: `1px solid ${T.gold}`, fontWeight: 700, cursor: "default" };
  const arrowStyle = (disabled) => ({ ...base, padding: "0 10px", ...(disabled ? { opacity: 0.28, cursor: "default" } : {}) });

  if (isMobile) {
    return (
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 8, marginTop: 16 }}>
        <button style={arrowStyle(page === 1)} onClick={() => { if (page > 1) go(page - 1); }} disabled={page === 1}>←</button>
        <span style={{ fontSize: 12, color: T.muted, minWidth: 72, textAlign: "center" }}>
          strana <strong style={{ color: T.text }}>{page}</strong> / {totalPages}
        </span>
        <button style={arrowStyle(page === totalPages)} onClick={() => { if (page < totalPages) go(page + 1); }} disabled={page === totalPages}>→</button>
      </div>
    );
  }

  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 4, marginTop: 16, flexWrap: "wrap" }}>
      <button style={arrowStyle(page === 1)} onClick={() => { if (page > 1) go(page - 1); }} disabled={page === 1}>← Předchozí</button>
      {getPages().map((p, i) =>
        p === "…" ? (
          <span key={`el-${i}`} style={{ color: T.muted, padding: "0 2px", lineHeight: "36px" }}>…</span>
        ) : (
          <button key={p} style={p === page ? activeStyle : base} onClick={() => { if (p !== page) go(p); }}>{p}</button>
        )
      )}
      <button style={arrowStyle(page === totalPages)} onClick={() => { if (page < totalPages) go(page + 1); }} disabled={page === totalPages}>Další →</button>
    </div>
  );
}

// ─── Empty ────────────────────────────────────────────────────────────────────
export function Empty() {
  return <div style={{ textAlign: "center", color: T.muted, padding: "48px 0", fontSize: 13 }}>Žádné výsledky</div>;
}

// ─── Bilance komponenty ───────────────────────────────────────────────────────
export function BilStat({ label, value, sub, color = T.text }) {
  return (
    <div>
      <div style={{ fontFamily: F.mono, fontSize: 10, color: T.muted, textTransform: 'uppercase', letterSpacing: '0.12em', marginBottom: 6 }}>{label}</div>
      <div style={{ fontFamily: F.display, fontSize: 36, fontWeight: 500, color, letterSpacing: '-0.04em', lineHeight: 1 }}>{value}</div>
      {sub && <div style={{ fontFamily: F.mono, fontSize: 10, color: T.muted, marginTop: 4 }}>{sub}</div>}
    </div>
  );
}

export function BilCard({ title, meta, children }) {
  return (
    <div>
      <div style={{
        display: 'flex', justifyContent: 'space-between', alignItems: 'baseline',
        paddingBottom: 8, borderBottom: `1px solid ${T.text}`, marginBottom: 16,
      }}>
        <div style={{ fontFamily: F.display, fontSize: 17, fontWeight: 500, color: T.text, letterSpacing: '-0.025em' }}>{title}</div>
        {meta && <div style={{ fontFamily: F.mono, fontSize: 10, color: T.muted, letterSpacing: '0.1em', textTransform: 'uppercase' }}>{meta}</div>}
      </div>
      {children}
    </div>
  );
}

// ─── Dashboard komponenty ─────────────────────────────────────────────────────
export function DashSectionHead({ title, meta, tight = false }) {
  return (
    <div style={{
      display: "flex", justifyContent: "space-between", alignItems: "baseline",
      paddingBottom: tight ? 6 : 9,
      borderBottom: `1px solid ${T.border}`,
      marginBottom: tight ? 12 : 16,
    }}>
      <div style={{ fontFamily: F.sans, fontSize: tight ? 17 : 20, fontWeight: 500, color: T.text, letterSpacing: "-0.025em" }}>{title}</div>
      {meta && <div style={{ fontFamily: F.mono, fontSize: 10, color: T.muted, letterSpacing: "0.1em", textTransform: "uppercase" }}>{meta}</div>}
    </div>
  );
}

export function DashKV({ label, value, suffix }) {
  return (
    <div>
      <div style={{ fontFamily: F.mono, fontSize: 10, color: T.muted, letterSpacing: "0.12em", textTransform: "uppercase", marginBottom: 6 }}>{label}</div>
      <div style={{ display: "flex", alignItems: "baseline", gap: 5 }}>
        <span style={{ fontFamily: F.display, fontSize: 40, fontWeight: 500, color: T.text, letterSpacing: "-0.04em", lineHeight: 1 }}>{value}</span>
        {suffix && <span style={{ fontFamily: F.mono, fontSize: 11, color: T.muted }}>{suffix}</span>}
      </div>
    </div>
  );
}

export function BarChart({ data, height = 120, accent = false }) {
  const max = Math.max(...data.map(d => d.value), 1);
  const maxVal = Math.max(...data.map(d => d.value));
  return (
    <div style={{ display: 'flex', alignItems: 'flex-end', gap: 4, borderBottom: `1px solid ${T.border}`, paddingBottom: 4 }}>
      {data.map((d, i) => {
        const isTop = d.value === maxVal && d.value > 0;
        const isLast = i === data.length - 1;
        const bg = isTop && accent ? T.gold : isLast && accent ? T.gold : T.text;
        const op = isTop || isLast ? 1 : 0.45;
        return (
          <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-end', gap: 4, minWidth: 0 }}>
            {d.value > 0 && <div style={{ fontFamily: F.mono, fontSize: 9, color: isTop && accent ? T.gold : T.muted, fontWeight: isTop ? 600 : 400 }}>{d.value}</div>}
            <div style={{ width: '100%', height: `${Math.max((d.value / max) * height, d.value > 0 ? 3 : 0)}px`, background: bg, opacity: op }} />
          </div>
        );
      })}
    </div>
  );
}

export function BarLabels({ data }) {
  const maxVal = Math.max(...data.map(d => d.value));
  return (
    <div style={{ display: 'flex', gap: 4, marginTop: 6 }}>
      {data.map((d, i) => (
        <div key={i} style={{ flex: 1, fontFamily: F.mono, fontSize: 9, color: d.value === maxVal && d.value > 0 ? T.gold : T.muted, textAlign: 'center', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{d.label}</div>
      ))}
    </div>
  );
}

export function HBarChart({ data, limit = 20 }) {
  const visible = data.slice(0, limit);
  const max = Math.max(...visible.map(d => d.value), 1);
  return (
    <div>
      {visible.map((d, i) => (
        <div key={i} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 30px', gap: 10, padding: '6px 0', alignItems: 'center', borderBottom: i < visible.length - 1 ? `1px solid ${T.border}` : 'none' }}>
          <span style={{ fontFamily: F.display, fontSize: 14, fontWeight: 500, color: T.text, letterSpacing: '-0.01em' }}>{d.label}</span>
          <div style={{ height: 3, background: T.border, position: 'relative' }}>
            <div style={{ position: 'absolute', inset: 0, width: `${(d.value / max) * 100}%`, background: i === 0 ? T.gold : T.text }} />
          </div>
          <span style={{ fontFamily: F.mono, fontSize: 11, color: T.text, textAlign: 'right' }}>{d.value}</span>
        </div>
      ))}
    </div>
  );
}

// ─── FilterPill / TabHeader ───────────────────────────────────────────────────
export function FilterPill({ label, active, onClick }) {
  return (
    <button onClick={onClick} style={{ padding: "4px 10px", fontSize: 11, cursor: "pointer", border: `1px solid ${active ? T.gold : T.border}`, background: active ? T.gold : "transparent", color: active ? (T.mode === "dark" ? "#0f0e0c" : "#fff8f0") : T.muted, fontWeight: active ? 600 : 400, whiteSpace: "nowrap", fontFamily: F.mono, letterSpacing: "0.04em" }}>
      {label}
    </button>
  );
}

export function TabHeader({ count, onAdd, q, setQ, addLabel, onToggleFilters, activeFilterCount, sortOptions, sort, setSort }) {
  const isMobile = useMobile();
  if (isMobile) {
    return (
      <div style={{ marginBottom: 12, fontFamily: F.mono, fontSize: 11 }}>
        {/* Row 1: search */}
        <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "5px 10px", background: T.surface, border: `1px solid ${T.border}`, marginBottom: 8 }}>
          <span style={{ flexShrink: 0, color: T.muted }}>⌕</span>
          <input value={q} onChange={e => setQ(e.target.value)} placeholder="Vyhledat..."
            style={{ background: "none", border: "none", outline: "none", color: T.text, fontFamily: F.mono, fontSize: 13, width: "100%", padding: 0 }} />
        </div>
        {/* Row 2: filtry + sort + count + add */}
        <div style={{ display: "flex", gap: 6, alignItems: "center", flexWrap: "wrap" }}>
          {onToggleFilters && (
            <button onClick={onToggleFilters} style={{
              padding: "5px 10px", background: activeFilterCount > 0 ? T.gold : "transparent",
              border: `1px solid ${activeFilterCount > 0 ? T.gold : T.border}`,
              color: activeFilterCount > 0 ? "#0f0e0c" : T.muted,
              fontFamily: F.mono, fontSize: 11, cursor: "pointer",
            }}>Filtry{activeFilterCount > 0 ? ` · ${activeFilterCount} ×` : ""}</button>
          )}
          {sortOptions && (
            <select value={sort} onChange={e => setSort(e.target.value)} style={{
              background: T.surface, border: `1px solid ${T.border}`,
              color: T.muted, fontFamily: F.mono, fontSize: 11,
              padding: "5px 8px", cursor: "pointer", outline: "none",
            }}>
              {sortOptions.map(o => <option key={o.value} value={o.value} style={{ background: T.surface, color: T.text }}>{o.label}</option>)}
            </select>
          )}
          <span style={{ color: T.muted, marginLeft: "auto", flexShrink: 0 }}>{count} záz.</span>
          {onAdd && (
            <button onClick={onAdd} style={{
              padding: "5px 12px", background: T.text, color: T.bg,
              border: "none", fontFamily: F.mono, fontSize: 11,
              letterSpacing: "0.06em", cursor: "pointer", fontWeight: 600,
            }}>+ Přidat</button>
          )}
        </div>
      </div>
    );
  }
  return (
    <div style={{
      display: "flex", gap: 8, alignItems: "center",
      padding: "10px 0",
      borderBottom: `1px solid ${T.border}`,
      marginBottom: 16,
      fontFamily: F.mono, fontSize: 11,
    }}>
      {/* Search */}
      <div style={{
        display: "flex", alignItems: "center", gap: 8,
        padding: "5px 10px", background: T.surface,
        border: `1px solid ${T.border}`, color: T.muted, minWidth: 220,
      }}>
        <span style={{ flexShrink: 0 }}>⌕</span>
        <input
          value={q} onChange={e => setQ(e.target.value)}
          placeholder="Vyhledat..."
          style={{ background: "none", border: "none", outline: "none", color: T.text, fontFamily: F.mono, fontSize: 11, width: "100%", padding: 0 }}
        />
      </div>
      <div style={{ width: 1, height: 20, background: T.border, flexShrink: 0 }} />
      {onToggleFilters && (
        <button onClick={onToggleFilters} style={{
          padding: "5px 10px", background: activeFilterCount > 0 ? T.gold : "transparent",
          border: `1px solid ${activeFilterCount > 0 ? T.gold : T.border}`,
          color: activeFilterCount > 0 ? (T.mode === "dark" ? "#0f0e0c" : "#fff8f0") : T.muted,
          fontFamily: F.mono, fontSize: 11, cursor: "pointer", letterSpacing: "0.04em",
        }}>
          Filtry{activeFilterCount > 0 ? ` · ${activeFilterCount} ×` : ""}
        </button>
      )}
      {sortOptions && (
        <select value={sort} onChange={e => setSort(e.target.value)} style={{
          background: T.surface, border: `1px solid ${T.border}`,
          color: T.muted, fontFamily: F.mono, fontSize: 11,
          padding: "5px 8px", cursor: "pointer", outline: "none",
        }}>
          {sortOptions.map(o => <option key={o.value} value={o.value} style={{ background: T.surface, color: T.text }}>{o.label}</option>)}
        </select>
      )}
      <div style={{ flex: 1 }} />
      <span style={{ color: T.muted, letterSpacing: "0.05em", flexShrink: 0 }}>{count} záznamů</span>
      {onAdd && (
        <button onClick={onAdd} style={{
          padding: "5px 12px", background: T.text, color: T.bg,
          border: "none", fontFamily: F.mono, fontSize: 11,
          letterSpacing: "0.06em", cursor: "pointer", fontWeight: 600,
        }}>+ {addLabel}</button>
      )}
    </div>
  );
}
