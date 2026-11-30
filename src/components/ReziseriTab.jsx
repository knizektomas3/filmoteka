import { useState, useMemo } from "react";
import { supabase } from "../lib/supabase";
import { T, btnSecondary } from "../theme";
import { PAGE_SIZE } from "../constants";
import {
  Modal, useConfirm, Pagination, Empty, FilterPill, TabHeader,
} from "./primitives";
import { emptyOsoba, OsobaForm, OsobaDetailModal, OsobaTableHeader, OsobaCard } from "./HerciTab";

export function ReziseriTab({ reziseri, setReziseri, filmy, herci, isAdmin, userId }) {
  const [q, setQ] = useState("");
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyOsoba);
  const [detail, setDetail] = useState(null);

  const countMap = useMemo(() => {
    const m = {};
    filmy.filter(f => !f.rewatch).forEach(f => (f.reziserIds ?? []).forEach(id => { m[id] = (m[id] ?? 0) + 1; }));
    return m;
  }, [filmy]);

  const [osobaFilter, setOsobaFilter] = useState(null);

  const filtered = useMemo(() =>
    reziseri
      .filter(r => r.jmeno?.toLowerCase().includes(q.toLowerCase()))
      .filter(r => osobaFilter === 'oblibeny' ? r.oblibeny : osobaFilter === 'mrtvy' ? r.zijici === 'Ne' : true)
      .sort((a, b) => a.jmeno.localeCompare(b.jmeno, "cs")),
    [reziseri, q, osobaFilter]
  );

  const [page, setPage] = useState(1);

  const [confirm, confirmDialog] = useConfirm();
  const closeModal = () => { setModal(false); setForm(emptyOsoba()); setEditing(null); };
  const openAdd = () => { setEditing(null); setForm(emptyOsoba()); setModal(true); };
  const openEdit = r => { setEditing(r.id); setForm({ ...r }); setModal(true); };
  const save = async () => {
    if (!form.jmeno?.trim()) return;
    if (editing) {
      const { neoblibeny: _, ...formReziser } = form;
      const { error } = await supabase.from("reziseri").update(formReziser).eq("id", form.id);
      if (error) { await confirm("Chyba při ukládání: " + error.message, { alert: true, confirmLabel: "OK" }); return; }
      setReziseri(rs => rs.map(r => r.id === editing ? form : r));
    } else {
      const dup = reziseri.find(r => r.jmeno?.toLowerCase() === form.jmeno.toLowerCase() && String(r.rokNarozeni) === String(form.rokNarozeni));
      if (dup && !await confirm(`${dup.jmeno}${dup.rokNarozeni ? ` (${dup.rokNarozeni})` : ""} už je v databázi. Pokračovat?`, { confirmLabel: "Pokračovat" })) return;
      const { neoblibeny: _, ...formReziser } = form;
      const { error } = await supabase.from("reziseri").insert(formReziser);
      if (error) { await confirm("Chyba při ukládání: " + error.message, { alert: true, confirmLabel: "OK" }); return; }
      setReziseri(rs => [...rs, form]);
    }
    closeModal();
  };
  const del = async id => {
    if (!await confirm("Smazat režiséra?", { detail: "Tato akce je nevratná.", danger: true, confirmLabel: "Smazat" })) return;
    const { error } = await supabase.from("reziseri").delete().eq("id", id);
    if (error) { await confirm("Chyba při mazání: " + error.message, { alert: true, confirmLabel: "OK" }); return; }
    setReziseri(rs => rs.filter(r => r.id !== id));
  };

  const handleToggle = async (id, field, value) => {
    const update = field === "zijici" ? { zijici: value ? "Ne" : "Ano" } : { [field]: value };
    await supabase.from("reziseri").update(update).eq("id", id);
    setReziseri(rs => rs.map(r => r.id === id ? { ...r, ...update } : r));
    setDetail(d => d && d.id === id ? { ...d, ...update } : d);
  };

  return (
    <div>
      <TabHeader count={filtered.length} onAdd={isAdmin ? openAdd : null} q={q} setQ={v => { setQ(v); setPage(1); }} addLabel="Přidat režiséra" />
      <div style={{ display: "flex", gap: 6, marginBottom: 14 }}>
        {[{k: null, l: "Všichni"}, {k: "oblibeny", l: "★ Oblíbení"}, {k: "mrtvy", l: "† Po smrti"}].map(({ k, l }) => (
          <FilterPill key={l} label={l} active={osobaFilter === k} onClick={() => { setOsobaFilter(k); setPage(1); }} />
        ))}
      </div>
      {filtered.length > 0 ? (
        <>
          <div style={{ border: `1px solid ${T.border}`, overflow: "hidden" }}>
            <OsobaTableHeader />
            {filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE).map(r => <OsobaCard key={r.id} osoba={r} onEdit={openEdit} onDelete={del} onDetail={setDetail} filmCount={countMap[r.id] ?? 0} isAdmin={isAdmin} />)}
          </div>
          <Pagination page={page} total={filtered.length} onChange={setPage} />
        </>
      ) : <Empty />}
      <Modal open={modal} title={editing ? "Upravit režiséra" : "Přidat režiséra"} onClose={closeModal} onSave={save}>
        <OsobaForm data={form} setData={setForm} />
      </Modal>
      {detail && <OsobaDetailModal osoba={detail} filmy={filmy} herci={herci} reziseri={reziseri} onClose={() => setDetail(null)} onToggle={handleToggle} />}
      {confirmDialog}
    </div>
  );
}
