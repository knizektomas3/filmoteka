import { useState, useRef, useEffect } from "react";
import { supabase } from "../lib/supabase";
import { T, F, inp, btnPrimary, btnSecondary } from "../theme";
import { useSettings } from "../theme";
import { useEscClose } from "../hooks";

export function LoginModal({ open, onClose }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const login = async () => {
    setLoading(true); setError("");
    const { error: err } = await supabase.auth.signInWithPassword({ email, password });
    setLoading(false);
    if (err) setError("Nesprávný e-mail nebo heslo.");
    else onClose();
  };

  if (!open) return null;
  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.7)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000 }}>
      <div style={{ background: T.surface, border: `1px solid ${T.border}`, borderRadius: 8, width: 340, padding: 28 }}>
        <div style={{ fontSize: 16, fontWeight: 700, color: T.text, fontFamily: F.display, marginBottom: 20 }}>Přihlásit se</div>
        <div style={{ marginBottom: 12 }}>
          <label style={{ fontSize: 10, color: T.muted, textTransform: "uppercase", letterSpacing: "0.1em", display: "block", marginBottom: 4 }}>E-mail</label>
          <input type="email" value={email} onChange={e => setEmail(e.target.value)} style={inp} onKeyDown={e => e.key === "Enter" && login()} />
        </div>
        <div style={{ marginBottom: 16 }}>
          <label style={{ fontSize: 10, color: T.muted, textTransform: "uppercase", letterSpacing: "0.1em", display: "block", marginBottom: 4 }}>Heslo</label>
          <input type="password" value={password} onChange={e => setPassword(e.target.value)} style={inp} onKeyDown={e => e.key === "Enter" && login()} />
        </div>
        {error && <div style={{ fontSize: 12, color: T.danger, marginBottom: 12 }}>{error}</div>}
        <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
          <button onClick={onClose} style={btnSecondary}>Zrušit</button>
          <button onClick={login} style={btnPrimary} disabled={loading}>{loading ? "..." : "Přihlásit"}</button>
        </div>
      </div>
    </div>
  );
}

export function ResetPasswordModal({ open, onDone }) {
  const [password, setPassword] = useState("");
  const [password2, setPassword2] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  const save = async () => {
    if (password.length < 6) { setError("Heslo musí mít alespoň 6 znaků."); return; }
    if (password !== password2) { setError("Hesla se neshodují."); return; }
    setLoading(true); setError("");
    const { error: err } = await supabase.auth.updateUser({ password });
    setLoading(false);
    if (err) { setError(err.message); return; }
    setDone(true);
    setTimeout(onDone, 1500);
  };

  if (!open) return null;
  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.8)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 2000 }}>
      <div style={{ background: T.surface, border: `1px solid ${T.border}`, borderRadius: 8, width: 340, padding: 28 }}>
        <div style={{ fontSize: 16, fontWeight: 700, color: T.text, fontFamily: F.display, marginBottom: 20 }}>Nastavit nové heslo</div>
        {done ? (
          <div style={{ fontSize: 13, color: T.green, textAlign: "center", padding: "12px 0" }}>✓ Heslo bylo změněno.</div>
        ) : (
          <>
            <div style={{ marginBottom: 12 }}>
              <label style={{ fontSize: 10, color: T.muted, textTransform: "uppercase", letterSpacing: "0.1em", display: "block", marginBottom: 4 }}>Nové heslo</label>
              <input type="password" value={password} onChange={e => setPassword(e.target.value)} style={inp} autoFocus />
            </div>
            <div style={{ marginBottom: 16 }}>
              <label style={{ fontSize: 10, color: T.muted, textTransform: "uppercase", letterSpacing: "0.1em", display: "block", marginBottom: 4 }}>Zopakovat heslo</label>
              <input type="password" value={password2} onChange={e => setPassword2(e.target.value)} style={inp} onKeyDown={e => e.key === "Enter" && save()} />
            </div>
            {error && <div style={{ fontSize: 12, color: T.danger, marginBottom: 12 }}>{error}</div>}
            <button onClick={save} style={{ ...btnPrimary, width: "100%" }} disabled={loading}>{loading ? "..." : "Uložit heslo"}</button>
          </>
        )}
      </div>
    </div>
  );
}

export function SettingsListEditor({ label, items, setItems }) {
  const [newItem, setNewItem] = useState("");
  const [dupError, setDupError] = useState(false);
  const dupTimeout = useRef(null);
  useEffect(() => () => clearTimeout(dupTimeout.current), []);
  const add = () => {
    const v = newItem.trim();
    if (!v) return;
    if (items.some(x => x.toLowerCase() === v.toLowerCase())) {
      setDupError(true);
      clearTimeout(dupTimeout.current);
      dupTimeout.current = setTimeout(() => setDupError(false), 2500);
      return;
    }
    setItems([...items].concat(v).sort((a, b) => a.localeCompare(b, "cs")));
    setNewItem("");
    setDupError(false);
  };
  const remove = item => setItems(items.filter(x => x !== item));
  return (
    <div style={{ marginBottom: 24 }}>
      <div style={{ fontSize: 10, color: T.muted, textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 8 }}>{label}</div>
      <div style={{ display: "flex", gap: 6, marginBottom: dupError ? 6 : 10 }}>
        <input
          value={newItem}
          onChange={e => { setNewItem(e.target.value); setDupError(false); }}
          onKeyDown={e => e.key === "Enter" && add()}
          placeholder="Nová položka..."
          style={{ ...inp, flex: 1, borderColor: dupError ? T.danger : undefined }}
        />
        <button onClick={add} style={btnPrimary}>Přidat</button>
      </div>
      {dupError && <div style={{ fontSize: 11, color: T.danger, marginBottom: 8 }}>Tato položka už existuje.</div>}
      <div style={{ display: "flex", flexWrap: "wrap", gap: 5 }}>
        {items.map(item => (
          <span key={item} style={{ display: "flex", alignItems: "center", gap: 4, padding: "3px 8px", borderRadius: 20, fontSize: 12, border: `1px solid ${T.border}`, background: T.elevated, color: T.text }}>
            {item}
            <button onClick={() => remove(item)} style={{ background: "none", border: "none", cursor: "pointer", color: T.muted, fontSize: 13, padding: 0, lineHeight: 1 }}>×</button>
          </span>
        ))}
      </div>
    </div>
  );
}

export function SettingsModal({ open, onClose }) {
  const { platformy, setPlatformy, narodnosti, setNarodnosti } = useSettings();
  useEscClose(onClose);
  if (!open) return null;
  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.7)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000 }}>
      <div style={{ background: T.surface, border: `1px solid ${T.border}`, borderRadius: 8, width: 520, maxWidth: "95vw", padding: 28, maxHeight: "85vh", overflowY: "auto" }}>
        <div style={{ fontSize: 16, fontWeight: 700, color: T.text, fontFamily: F.display, marginBottom: 20 }}>Nastavení dropdownů</div>
        <SettingsListEditor label="Platformy" items={platformy} setItems={setPlatformy} />
        <SettingsListEditor label="Národnosti" items={narodnosti} setItems={setNarodnosti} />
        <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 8 }}>
          <button onClick={onClose} style={btnSecondary}>Zavřít</button>
        </div>
      </div>
    </div>
  );
}
