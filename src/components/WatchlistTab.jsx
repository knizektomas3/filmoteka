import { useState, useMemo } from "react";
import { supabase } from "../lib/supabase";
import { T, F, inp, btnPrimary, btnSecondary, btnDanger, cardStyle, useMobile } from "../theme";
import { useSettings } from "../theme";
import { uid, today } from "../utils";
import {
  Modal, useConfirm, TextInput, SelectInput, Field,
  GenreSelector, Badge, TagList, Empty, TabHeader,
} from "./primitives";
import { FilmForm, emptyFilm } from "./FilmyTab";
import { SerialForm, emptySerial } from "./SerialyTab";

const emptyWatchItem = () => ({ id: uid(), typ: "film", nazev: "", platforma: "", rok: "", zanry: [], poznamka: "" });

const watchToFilm = (item) => ({
  ...emptyFilm(),
  nazev: item.nazev ?? "",
  ceskyNazev: "",
  zanry: item.zanry ?? [],
  rok: item.rok ?? "",
  platforma: item.platforma ?? "",
});

const watchToSerial = (item) => ({
  ...emptySerial(),
  nazev: item.nazev ?? "",
  ceskyNazev: "",
  zanry: item.zanry ?? [],
  rok: item.rok ?? "",
  platforma: item.platforma ?? "",
  stav: "Dokoukáno",
  konecSledovani: today(),
});

export function WatchlistTab({ watchlist, setWatchlist, herci, reziseri, setFilmy, setSerialy, isAdmin }) {
  const { platformy } = useSettings();
  const [q, setQ] = useState("");
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyWatchItem());

  // "Označit jako zhlédnutý" stav
  const [oznacitItem, setOznacitItem] = useState(null);   // původní watchlist položka
  const [oznacitForm, setOznacitForm] = useState(null);   // formulář film/serial

  const filtered = useMemo(() =>
    watchlist.filter(x => !q || x.nazev?.toLowerCase().includes(q.toLowerCase())),
    [watchlist, q]
  );

  const byPlatform = useMemo(() => {
    const groups = {};
    filtered.forEach(x => {
      const k = x.platforma || "Bez platformy";
      if (!groups[k]) groups[k] = [];
      groups[k].push(x);
    });
    return Object.entries(groups).sort((a, b) => b[1].length - a[1].length);
  }, [filtered]);

  const [confirm, confirmDialog] = useConfirm();

  // ── Watchlist CRUD ────────────────────────────────────────────────────────
  const closeModal = () => { setModal(false); setForm(emptyWatchItem()); setEditing(null); };
  const openAdd = () => { setEditing(null); setForm(emptyWatchItem()); setModal(true); };
  const openEdit = item => { setEditing(item.id); setForm({ ...item }); setModal(true); };
  const save = async () => {
    if (!form.nazev?.trim()) return;
    if (editing) {
      const { error } = await supabase.from("watchlist").update(form).eq("id", form.id);
      if (error) { await confirm("Chyba při ukládání: " + error.message, { alert: true, confirmLabel: "OK" }); return; }
      setWatchlist(w => w.map(x => x.id === editing ? form : x));
    } else {
      const { error } = await supabase.from("watchlist").insert({ ...form });
      if (error) { await confirm("Chyba při ukládání: " + error.message, { alert: true, confirmLabel: "OK" }); return; }
      setWatchlist(w => [form, ...w]);
    }
    closeModal();
  };
  const del = async id => {
    if (!await confirm("Smazat ze watchlistu?", { detail: "Tato akce je nevratná.", danger: true, confirmLabel: "Smazat" })) return;
    const { error } = await supabase.from("watchlist").delete().eq("id", id);
    if (error) { await confirm("Chyba při mazání: " + error.message, { alert: true, confirmLabel: "OK" }); return; }
    setWatchlist(w => w.filter(x => x.id !== id));
  };

  // ── Označit jako zhlédnutý ────────────────────────────────────────────────
  const openOznacit = (item) => {
    setOznacitItem(item);
    setOznacitForm(item.typ === "serial" ? watchToSerial(item) : watchToFilm(item));
  };
  const closeOznacit = () => { setOznacitItem(null); setOznacitForm(null); };
  const saveOznacit = async () => {
    if (!oznacitForm?.nazev?.trim()) return;
    const tabulka = oznacitItem.typ === "serial" ? "serialy" : "filmy";
    const { error } = await supabase.from(tabulka).insert({ ...oznacitForm });
    if (error) { await confirm("Chyba při ukládání: " + error.message, { alert: true, confirmLabel: "OK" }); return; }

    if (oznacitItem.typ === "serial") {
      setSerialy(ss => [oznacitForm, ...ss]);
    } else {
      setFilmy(fs => [oznacitForm, ...fs]);
    }

    // Smaž z watchlistu
    const { error: delErr } = await supabase.from("watchlist").delete().eq("id", oznacitItem.id);
    if (!delErr) setWatchlist(w => w.filter(x => x.id !== oznacitItem.id));
    closeOznacit();
  };

  const u = (k, v) => setForm(d => ({ ...d, [k]: v }));
  const isMobile = useMobile();

  return (
    <div>
      <TabHeader count={filtered.length} onAdd={isAdmin ? openAdd : null} q={q} setQ={setQ} addLabel="Přidat" />

      {/* Přehled platforem */}
      {watchlist.length > 0 && (
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 24 }}>
          {Object.entries((() => { const m = {}; watchlist.forEach(x => { const k = x.platforma||"Bez platformy"; m[k]=(m[k]||0)+1; }); return m; })()).sort((a,b) => b[1]-a[1]).map(([plat, cnt]) => (
            <div key={plat} style={{ background: T.elevated, border: `1px solid ${T.border}`, borderRadius: 8, padding: "10px 16px", display: "flex", flexDirection: "column", alignItems: "center", minWidth: 80 }}>
              <div style={{ fontSize: 22, fontWeight: 800, color: T.gold, fontFamily: F.display, lineHeight: 1 }}>{cnt}</div>
              <div style={{ fontSize: 11, color: T.muted, marginTop: 3, textAlign: "center" }}>{plat}</div>
            </div>
          ))}
        </div>
      )}

      {byPlatform.length === 0 && <Empty />}

      {byPlatform.map(([plat, items]) => (
        <div key={plat} style={{ marginBottom: 28 }}>
          <div style={{ fontSize: 10, color: T.muted, textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 10, display: "flex", alignItems: "center", gap: 8 }}>
            {plat}
            <span style={{ background: T.elevated, border: `1px solid ${T.border}`, borderRadius: 10, padding: "0 6px", fontSize: 10, color: T.gold }}>{items.length}</span>
          </div>
          {items.map(item => (
            <div key={item.id} style={{ ...cardStyle, borderColor: T.border }}>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 7, marginBottom: 4, flexWrap: "wrap" }}>
                  <span style={{ fontSize: 15, fontWeight: 600, color: T.text, fontFamily: F.display }}>{item.nazev}</span>
                  {item.rok && <span style={{ color: T.muted, fontSize: 12 }}>{item.rok}</span>}
                  <Badge color={item.typ === "serial" ? T.blue : T.purple}>{item.typ === "serial" ? "Seriál" : "Film"}</Badge>
                </div>
                {(item.zanry ?? []).length > 0 && <div style={{ marginBottom: 4 }}><TagList items={item.zanry} /></div>}
                {item.poznamka && <div style={{ fontSize: 12, color: T.muted, fontStyle: "italic" }}>{item.poznamka}</div>}
              </div>
              {isAdmin && (
                <div style={{ display: "flex", alignItems: "center", gap: 6, marginLeft: 14, flexShrink: 0, flexWrap: isMobile ? "wrap" : "nowrap" }}>
                  <button
                    onClick={() => openOznacit(item)}
                    title="Označit jako zhlédnutý"
                    style={{ ...btnPrimary, fontSize: 11, padding: "5px 10px", whiteSpace: "nowrap" }}
                  >✓ Zhlédnuto</button>
                  <button onClick={() => openEdit(item)} style={btnSecondary}>Upravit</button>
                  <button onClick={() => del(item.id)} style={btnDanger}>✕</button>
                </div>
              )}
            </div>
          ))}
        </div>
      ))}

      {/* Modal – přidat/upravit watchlist položku */}
      <Modal open={modal} title={editing ? "Upravit položku" : "Přidat do watchlistu"} onClose={closeModal} onSave={save}>
        <div style={{ display: "grid", gap: "0 20px" }}>
          <TextInput label="Název" value={form.nazev} onChange={v => u("nazev", v)} placeholder="Název filmu / seriálu" />
          <Field label="Typ">
            <div style={{ display: "flex", gap: 6 }}>
              {["film","serial"].map(t => (
                <button key={t} onClick={() => u("typ", t)} style={{ ...btnSecondary, borderColor: form.typ === t ? T.gold : T.border, color: form.typ === t ? T.gold : T.muted }}>
                  {t === "film" ? "Film" : "Seriál"}
                </button>
              ))}
            </div>
          </Field>
          <SelectInput label="Platforma" value={form.platforma} onChange={v => u("platforma", v)} options={platformy} />
          <TextInput label="Rok" value={form.rok} onChange={v => u("rok", v)} placeholder="2024" />
          <GenreSelector value={form.zanry} onChange={v => u("zanry", v)} />
          <Field label="Poznámka">
            <input value={form.poznamka ?? ""} onChange={e => u("poznamka", e.target.value)} placeholder="Proč chceš vidět..." style={inp} />
          </Field>
        </div>
      </Modal>

      {/* Modal – označit jako zhlédnutý */}
      {oznacitItem && oznacitForm && (
        <Modal
          open={true}
          title={`Zhlédnuto: ${oznacitItem.nazev}`}
          onClose={closeOznacit}
          onSave={saveOznacit}
          wide
        >
          {oznacitItem.typ === "serial"
            ? <SerialForm data={oznacitForm} setData={setOznacitForm} herci={herci ?? []} />
            : <FilmForm data={oznacitForm} setData={setOznacitForm} herci={herci ?? []} reziseri={reziseri ?? []} />
          }
        </Modal>
      )}

      {confirmDialog}
    </div>
  );
}
