import { useState, useMemo } from "react";
import { supabase } from "../lib/supabase";
import { T, F, btnSecondary, btnDanger, useMobile } from "../theme";
import { useSettings } from "../theme";
import { PAGE_SIZE } from "../constants";
import { useEscClose } from "../hooks";
import { uid } from "../utils";
import {
  Modal, useConfirm, TextInput, SelectInput, CheckInput, Field,
  Pagination, Empty, FilterPill, TabHeader,
} from "./primitives";
import { FilmDetailModal } from "./FilmyTab";
import { SerialDetailModal } from "./SerialyTab";

// ─── emptyOsoba ───────────────────────────────────────────────────────────────
export const emptyOsoba = () => ({
  id: uid(), jmeno: "", narodnost: "", rokNarozeni: "", zijici: "Ano",
  oblibeny: false, neoblibeny: false,
});

// ─── OsobaForm ────────────────────────────────────────────────────────────────
export function OsobaForm({ data, setData, showNeoblibeny = false }) {
  const u = (k, v) => setData(d => ({ ...d, [k]: v }));
  const { narodnosti } = useSettings();
  return (
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0 20px" }}>
      <div style={{ gridColumn: "1/-1" }}>
        <TextInput label="Jméno *" value={data.jmeno} onChange={v => u("jmeno", v)} />
      </div>
      <SelectInput label="Národnost" value={data.narodnost} onChange={v => u("narodnost", v)} options={narodnosti} />
      <TextInput label="Rok narození" value={data.rokNarozeni} onChange={v => u("rokNarozeni", v)} type="number" placeholder="1970" />
      <SelectInput label="Žijící" value={data.zijici} onChange={v => u("zijici", v)} options={["Ano", "Ne"]} />
      <div style={{ gridColumn: "1/-1" }}>
        <Field label="Příznaky">
          <div style={{ display: "flex", gap: 24 }}>
            <CheckInput label="Oblíbený" checked={data.oblibeny} onChange={v => u("oblibeny", v)} />
            {showNeoblibeny && <CheckInput label="Neoblíbený" checked={data.neoblibeny} onChange={v => u("neoblibeny", v)} />}
          </div>
        </Field>
      </div>
    </div>
  );
}

// ─── OsobaDetailModal ─────────────────────────────────────────────────────────
export function OsobaDetailModal({ osoba, filmy, serialy, herci, reziseri, onClose, onToggle, showNeoblibeny = false }) {
  const [filmDetail, setFilmDetail] = useState(null);
  const [serialDetail, setSerialDetail] = useState(null);
  useEscClose(onClose);
  const osobaFilmy = filmy.filter(f =>
    !f.rewatch && ((f.herciIds ?? []).includes(osoba.id) || (f.reziserIds ?? []).includes(osoba.id))
  ).sort((a, b) => (b.rok || 0) - (a.rok || 0));
  const osobaSerialy = (serialy ?? []).filter(s =>
    (s.herciIds ?? []).includes(osoba.id)
  ).sort((a, b) => (b.rok || 0) - (a.rok || 0));

  const total = osobaFilmy.length + osobaSerialy.length;

  const asActor = filmy.filter(f => !f.rewatch && (f.herciIds ?? []).includes(osoba.id));
  const asDirector = filmy.filter(f => !f.rewatch && (f.reziserIds ?? []).includes(osoba.id));
  const dirCollab = {};
  asActor.forEach(f => (f.reziserIds ?? []).forEach(rid => { dirCollab[rid] = (dirCollab[rid] || 0) + 1; }));
  const topDirs = Object.entries(dirCollab)
    .map(([id, count]) => ({ osoba: (reziseri ?? []).find(r => r.id === id), count }))
    .filter(x => x.osoba).sort((a, b) => b.count - a.count).slice(0, 5);
  const actCollab = {};
  asDirector.forEach(f => (f.herciIds ?? []).forEach(hid => { actCollab[hid] = (actCollab[hid] || 0) + 1; }));
  const topActs = Object.entries(actCollab)
    .map(([id, count]) => ({ osoba: (herci ?? []).find(h => h.id === id), count }))
    .filter(x => x.osoba).sort((a, b) => b.count - a.count).slice(0, 5);

  const isMobile = useMobile();

  const toggleBtn = (label, active, color, field) => (
    <button
      onClick={() => onToggle && onToggle(osoba.id, field, !active)}
      style={{
        padding: "5px 12px", borderRadius: 4, cursor: "pointer",
        fontSize: 12, fontWeight: 600, border: `1px solid`,
        borderColor: active ? color : T.border,
        background: active ? color + "22" : "transparent",
        color: active ? color : T.muted,
        transition: "all 0.15s",
      }}
    >{label}</button>
  );

  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.8)", display: "flex", alignItems: isMobile ? "flex-end" : "center", justifyContent: "center", zIndex: 1000, padding: isMobile ? 0 : 20 }}
      onClick={e => e.target === e.currentTarget && onClose()}>
      <div style={{ background: T.surface, border: `1px solid ${T.border}`, borderRadius: isMobile ? "12px 12px 0 0" : 8, width: isMobile ? "100%" : 600, maxWidth: "100%", height: isMobile ? "85vh" : "auto", maxHeight: "92vh", display: "flex", flexDirection: "column" }}>
        <div style={{ padding: "14px 20px", borderBottom: `1px solid ${T.border}`, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div>
            <span style={{ fontSize: 16, fontWeight: 700, color: T.text, fontFamily: F.display }}>{osoba.jmeno}</span>
            <span style={{ fontSize: 12, color: T.muted, marginLeft: 10 }}>
              {osoba.narodnost}{osoba.rokNarozeni ? ` · *${osoba.rokNarozeni}` : ""}
              {osoba.zijici === "Ne" ? " · †" : ""}
            </span>
          </div>
          <button onClick={onClose} style={{ background: "none", border: "none", color: T.muted, cursor: "pointer", fontSize: 20, lineHeight: 1, padding: "0 4px" }}>×</button>
        </div>
        {onToggle && (
          <div style={{ padding: "10px 20px", borderBottom: `1px solid ${T.border}`, display: "flex", gap: 8, flexWrap: "wrap" }}>
            {toggleBtn("★ Oblíbený", osoba.oblibeny, T.gold, "oblibeny")}
            {showNeoblibeny && toggleBtn("✕ Neoblíbený", osoba.neoblibeny, T.danger, "neoblibeny")}
            {toggleBtn("† Po smrti", osoba.zijici === "Ne", T.muted, "zijici")}
          </div>
        )}
        <div style={{ padding: "16px 20px", overflowY: "auto", flex: 1, WebkitOverflowScrolling: "touch" }}>
          {total === 0 && <div style={{ color: T.muted, fontSize: 13, textAlign: "center", padding: "32px 0" }}>Žádné záznamy</div>}

          {osobaFilmy.length > 0 && (
            <>
              <div style={{ fontSize: 10, color: T.muted, textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 10 }}>Filmy ({osobaFilmy.length})</div>
              {osobaFilmy.map(f => (
                <div key={f.id} onClick={() => setFilmDetail(f)} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "7px 0", borderBottom: `1px solid ${T.border}`, cursor: "pointer" }}
                  onMouseEnter={e => e.currentTarget.style.background = T.elevated}
                  onMouseLeave={e => e.currentTarget.style.background = "transparent"}>
                  <div>
                    <span style={{ fontSize: 13, fontWeight: 600, color: T.gold, fontFamily: F.display }}>{f.nazev}</span>
                    {f.zanry?.length > 0 && <span style={{ fontSize: 11, color: T.muted, marginLeft: 8 }}>{f.zanry.join(", ")}</span>}
                  </div>
                  <div style={{ display: "flex", gap: 10, alignItems: "center", flexShrink: 0, marginLeft: 12 }}>
                    {f.rok && <span style={{ fontSize: 12, color: T.muted }}>{f.rok}</span>}
                    {f.hodnoceni && <span style={{ fontSize: 13, fontWeight: 700, color: f.hodnoceni >= 8 ? T.green : f.hodnoceni >= 6 ? T.gold : f.hodnoceni >= 4 ? T.orange : T.danger }}>{f.hodnoceni}/10</span>}
                  </div>
                </div>
              ))}
            </>
          )}

          {osobaSerialy.length > 0 && (
            <>
              <div style={{ fontSize: 10, color: T.muted, textTransform: "uppercase", letterSpacing: "0.1em", marginTop: osobaFilmy.length > 0 ? 20 : 0, marginBottom: 10 }}>Seriály ({osobaSerialy.length})</div>
              {osobaSerialy.map(s => (
                <div key={s.id} onClick={() => setSerialDetail(s)} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "7px 0", borderBottom: `1px solid ${T.border}`, cursor: "pointer" }}
                  onMouseEnter={e => e.currentTarget.style.background = T.elevated}
                  onMouseLeave={e => e.currentTarget.style.background = "transparent"}>
                  <div>
                    <span style={{ fontSize: 13, fontWeight: 600, color: T.gold, fontFamily: F.display }}>{s.nazev}</span>
                    {s.zanry?.length > 0 && <span style={{ fontSize: 11, color: T.muted, marginLeft: 8 }}>{s.zanry.join(", ")}</span>}
                  </div>
                  <div style={{ display: "flex", gap: 10, alignItems: "center", flexShrink: 0, marginLeft: 12 }}>
                    {s.rok && <span style={{ fontSize: 12, color: T.muted }}>{s.rok}</span>}
                    {s.hodnoceni && <span style={{ fontSize: 13, fontWeight: 700, color: s.hodnoceni >= 8 ? T.green : s.hodnoceni >= 6 ? T.gold : s.hodnoceni >= 4 ? T.orange : T.danger }}>{s.hodnoceni}/10</span>}
                  </div>
                </div>
              ))}
            </>
          )}
          {(topDirs.length > 0 || topActs.length > 0) && (
            <div style={{ marginTop: osobaFilmy.length > 0 || osobaSerialy.length > 0 ? 24 : 0 }}>
              {topDirs.length > 0 && (
                <>
                  <div style={{ fontSize: 10, color: T.muted, textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 10 }}>Nejčastěji ho obsazuje</div>
                  {topDirs.map(({ osoba: r, count }) => (
                    <div key={r.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "6px 0", borderBottom: `1px solid ${T.border}` }}>
                      <span style={{ fontSize: 13, color: T.text, fontFamily: F.display }}>{r.jmeno}</span>
                      <span style={{ fontSize: 11, color: T.muted, fontFamily: F.mono }}>{count}×</span>
                    </div>
                  ))}
                </>
              )}
              {topActs.length > 0 && (
                <>
                  <div style={{ fontSize: 10, color: T.muted, textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 10, marginTop: topDirs.length > 0 ? 20 : 0 }}>Nejčastěji obsazovaní herci</div>
                  {topActs.map(({ osoba: h, count }) => (
                    <div key={h.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "6px 0", borderBottom: `1px solid ${T.border}` }}>
                      <span style={{ fontSize: 13, color: T.text, fontFamily: F.display }}>{h.jmeno}</span>
                      <span style={{ fontSize: 11, color: T.muted, fontFamily: F.mono }}>{count}×</span>
                    </div>
                  ))}
                </>
              )}
            </div>
          )}
        </div>
        <div style={{ padding: "10px 20px", borderTop: `1px solid ${T.border}`, display: "flex", justifyContent: "flex-end" }}>
          <button onClick={onClose} style={btnSecondary}>Zavřít</button>
        </div>
      </div>
      {filmDetail && <FilmDetailModal film={filmDetail} filmy={filmy} herci={herci ?? []} reziseri={reziseri ?? []} onClose={() => setFilmDetail(null)} onEdit={() => {}} isAdmin={false} />}
      {serialDetail && <SerialDetailModal serial={serialDetail} serialy={serialy ?? []} herci={herci ?? []} onClose={() => setSerialDetail(null)} onEdit={() => {}} isAdmin={false} />}
    </div>
  );
}

// ─── OsobaTableHeader ─────────────────────────────────────────────────────────
export function OsobaTableHeader() {
  const isMobile = useMobile();
  if (isMobile) return null;
  const OSOBA_COLS = "minmax(0,1fr) 130px 80px 80px 130px";
  return (
    <div style={{
      display: "grid", gridTemplateColumns: OSOBA_COLS, gap: 12,
      padding: "8px 16px", borderBottom: `1px solid ${T.border}`,
      fontFamily: F.mono, fontSize: 9, color: T.muted,
      letterSpacing: "0.14em", textTransform: "uppercase",
      background: T.surface,
    }}>
      <div>jméno</div><div>národnost</div><div>narozen</div><div style={{ textAlign: "right" }}>záznamy</div><div></div>
    </div>
  );
}

// ─── OsobaCard ────────────────────────────────────────────────────────────────
export function OsobaCard({ osoba, onEdit, onDelete, onDetail, filmCount, isAdmin }) {
  const isMobile = useMobile();
  const [hover, setHover] = useState(false);
  const OSOBA_COLS = "minmax(0,1fr) 130px 80px 80px 130px";

  if (isMobile) {
    return (
      <div style={{ background: T.surface, border: `1px solid ${T.border}`, borderRadius: 8, padding: "13px 16px", marginBottom: 8, display: "flex", justifyContent: "space-between", alignItems: "center", transition: "border-color 0.15s", borderColor: hover ? T.borderHover : T.border, cursor: "pointer" }}
        onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}
        onClick={() => onDetail(osoba)}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: "flex", alignItems: "baseline", gap: 8, flexWrap: "wrap" }}>
            <span style={{ fontFamily: F.display, fontSize: 15, fontWeight: 500, color: T.text, letterSpacing: "-0.02em" }}>{osoba.jmeno}</span>
            {osoba.zijici === "Ne" && <span style={{ fontFamily: F.mono, fontSize: 9, color: T.muted }}>†</span>}
            {osoba.oblibeny && <span style={{ fontFamily: F.mono, fontSize: 9, color: T.gold }}>★</span>}
          </div>
          <div style={{ fontFamily: F.mono, fontSize: 10, color: T.muted, marginTop: 2 }}>
            {osoba.narodnost}{osoba.rokNarozeni ? ` · *${osoba.rokNarozeni}` : ""}
            {filmCount > 0 ? ` · ${filmCount} záz.` : ""}
          </div>
        </div>
        {isAdmin && (
          <div style={{ display: "flex", gap: 6, flexShrink: 0, marginLeft: 10 }} onClick={e => e.stopPropagation()}>
            <button onClick={() => onEdit(osoba)} style={{ ...btnSecondary, padding: "3px 8px", fontSize: 10 }}>upravit</button>
            <button onClick={() => onDelete(osoba.id)} style={{ ...btnDanger, padding: "3px 8px", fontSize: 10 }}>✕</button>
          </div>
        )}
      </div>
    );
  }

  return (
    <div style={{
      display: "grid", gridTemplateColumns: OSOBA_COLS, gap: 12,
      padding: "11px 16px", alignItems: "center",
      borderBottom: `1px solid ${T.border}`,
      background: hover ? T.elevated : T.surface,
      transition: "background 0.1s",
      cursor: "pointer",
    }}
      onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}
      onClick={() => onDetail(osoba)}>
      {/* Jméno + příznaky */}
      <div>
        <div style={{ display: "flex", alignItems: "baseline", gap: 8 }}>
          <span style={{ fontFamily: F.display, fontSize: 16, fontWeight: 500, color: T.text, letterSpacing: "-0.02em" }}>{osoba.jmeno}</span>
          {osoba.zijici === "Ne" && <span style={{ fontFamily: F.mono, fontSize: 9, color: T.muted, letterSpacing: "0.1em" }}>†</span>}
          {osoba.oblibeny && <span style={{ fontFamily: F.mono, fontSize: 9, color: T.gold, letterSpacing: "0.1em" }}>★ oblíbený</span>}
          {osoba.neoblibeny && <span style={{ fontFamily: F.mono, fontSize: 9, color: T.danger, letterSpacing: "0.1em" }}>✕ neoblíbený</span>}
        </div>
      </div>
      {/* Národnost */}
      <div style={{ fontFamily: F.mono, fontSize: 11, color: T.muted }}>{osoba.narodnost || ""}</div>
      {/* Rok narození */}
      <div style={{ fontFamily: F.mono, fontSize: 11, color: T.muted }}>{osoba.rokNarozeni ? `*${osoba.rokNarozeni}` : ""}</div>
      {/* Počet záznamů */}
      <div style={{ fontFamily: F.display, fontSize: 18, fontWeight: 500, color: filmCount > 0 ? T.text : T.muted, textAlign: "right", letterSpacing: "-0.03em", lineHeight: 1 }}>
        {filmCount > 0 ? filmCount : "—"}
      </div>
      {/* Admin */}
      <div style={{ display: "flex", justifyContent: "flex-end" }} onClick={e => e.stopPropagation()}>
        {isAdmin && <div style={{ display: "flex", gap: 4 }}>
          <button onClick={() => onEdit(osoba)} style={{ ...btnSecondary, padding: "3px 8px", fontSize: 10 }}>upravit</button>
          <button onClick={() => onDelete(osoba.id)} style={{ ...btnDanger, padding: "3px 8px", fontSize: 10 }}>✕</button>
        </div>}
      </div>
    </div>
  );
}

// ─── HerciTab ─────────────────────────────────────────────────────────────────
export function HerciTab({ herci, setHerci, filmy, serialy, reziseri, isAdmin, userId }) {
  const [q, setQ] = useState("");
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyOsoba);
  const [detail, setDetail] = useState(null);

  const countMap = useMemo(() => {
    const m = {};
    filmy.filter(f => !f.rewatch).forEach(f => (f.herciIds ?? []).forEach(id => { m[id] = (m[id] ?? 0) + 1; }));
    serialy.forEach(s => (s.herciIds ?? []).forEach(id => { m[id] = (m[id] ?? 0) + 1; }));
    return m;
  }, [filmy, serialy]);

  const [osobaFilter, setOsobaFilter] = useState(null);

  const filtered = useMemo(() =>
    herci
      .filter(h => h.jmeno?.toLowerCase().includes(q.toLowerCase()))
      .filter(h => osobaFilter === 'oblibeny' ? h.oblibeny : osobaFilter === 'neoblibeny' ? h.neoblibeny : osobaFilter === 'mrtvy' ? h.zijici === 'Ne' : true)
      .sort((a, b) => a.jmeno.localeCompare(b.jmeno, "cs")),
    [herci, q, osobaFilter]
  );

  const [page, setPage] = useState(1);

  const [confirm, confirmDialog] = useConfirm();
  const closeModal = () => { setModal(false); setForm(emptyOsoba()); setEditing(null); };
  const openAdd = () => { setEditing(null); setForm(emptyOsoba()); setModal(true); };
  const openEdit = h => { setEditing(h.id); setForm({ ...h }); setModal(true); };
  const save = async () => {
    if (!form.jmeno?.trim()) return;
    if (editing) {
      const { error } = await supabase.from("herci").update(form).eq("id", form.id);
      if (error) { await confirm("Chyba při ukládání: " + error.message, { alert: true, confirmLabel: "OK" }); return; }
      setHerci(hs => hs.map(h => h.id === editing ? form : h));
    } else {
      const dup = herci.find(h => h.jmeno?.toLowerCase() === form.jmeno.toLowerCase() && String(h.rokNarozeni) === String(form.rokNarozeni));
      if (dup && !await confirm(`${dup.jmeno}${dup.rokNarozeni ? ` (${dup.rokNarozeni})` : ""} už je v databázi. Pokračovat?`, { confirmLabel: "Pokračovat" })) return;
      const { error } = await supabase.from("herci").insert(form);
      if (error) { await confirm("Chyba při ukládání: " + error.message, { alert: true, confirmLabel: "OK" }); return; }
      setHerci(hs => [...hs, form]);
    }
    closeModal();
  };
  const del = async id => {
    if (!await confirm("Smazat herce?", { detail: "Tato akce je nevratná.", danger: true, confirmLabel: "Smazat" })) return;
    const { error } = await supabase.from("herci").delete().eq("id", id);
    if (error) { await confirm("Chyba při mazání: " + error.message, { alert: true, confirmLabel: "OK" }); return; }
    setHerci(hs => hs.filter(h => h.id !== id));
  };

  const handleToggle = async (id, field, value) => {
    const update = field === "zijici" ? { zijici: value ? "Ne" : "Ano" } : { [field]: value };
    await supabase.from("herci").update(update).eq("id", id);
    setHerci(hs => hs.map(h => h.id === id ? { ...h, ...update } : h));
    setDetail(d => d && d.id === id ? { ...d, ...update } : d);
  };

  return (
    <div>
      <TabHeader count={filtered.length} onAdd={isAdmin ? openAdd : null} q={q} setQ={v => { setQ(v); setPage(1); }} addLabel="Přidat herce" />
      <div style={{ display: "flex", gap: 6, marginBottom: 14 }}>
        {[{k: null, l: "Všichni"}, {k: "oblibeny", l: "★ Oblíbení"}, {k: "neoblibeny", l: "✕ Neoblíbení"}, {k: "mrtvy", l: "† Po smrti"}].map(({ k, l }) => (
          <FilterPill key={l} label={l} active={osobaFilter === k} onClick={() => { setOsobaFilter(k); setPage(1); }} />
        ))}
      </div>
      {filtered.length > 0 ? (
        <>
          <div style={{ border: `1px solid ${T.border}`, overflow: "hidden" }}>
            <OsobaTableHeader />
            {filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE).map(h => <OsobaCard key={h.id} osoba={h} onEdit={openEdit} onDelete={del} onDetail={setDetail} filmCount={countMap[h.id] ?? 0} isAdmin={isAdmin} />)}
          </div>
          <Pagination page={page} total={filtered.length} onChange={setPage} />
        </>
      ) : <Empty />}
      <Modal open={modal} title={editing ? "Upravit herce" : "Přidat herce"} onClose={closeModal} onSave={save}>
        <OsobaForm data={form} setData={setForm} showNeoblibeny />
      </Modal>
      {detail && <OsobaDetailModal osoba={detail} filmy={filmy} serialy={serialy} herci={herci} reziseri={reziseri} onClose={() => setDetail(null)} onToggle={handleToggle} showNeoblibeny />}
      {confirmDialog}
    </div>
  );
}
