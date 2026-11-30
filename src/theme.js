import { createContext, useContext } from "react";

export const F = {
  display: '"Inter", system-ui, sans-serif',
  sans:    '"Inter", system-ui, sans-serif',
  mono:    '"Inter", system-ui, sans-serif',
};

export const TDark = {
  bg: "#111111", surface: "#1e1e1e", elevated: "#2a2a2a",
  border: "#3a3a3a", borderHover: "#4d4d4d", hairSoft: "#242424",
  gold: "#d4d4d4",
  goldBg: "#2a2a2a",
  text: "#f2f2f2", muted: "#6b6b6b", dimmer: "#3a3a3a",
  inkSoft: "#c8c8c8", inkMuted: "#999999",
  tintMd: "rgba(255,255,255,0.08)", tintHi: "rgba(255,255,255,0.04)",
  danger: "#f87171", blue: "#60a5fa", purple: "#c084fc", green: "#4ade80", orange: "#fb923c",
};
export const TLight = {
  bg: "#ffffff", surface: "#f7f7f7", elevated: "#eeeeee",
  border: "#e2e2e2", borderHover: "#c8c8c8", hairSoft: "#f0f0f0",
  gold: "#1a1a1a",
  goldBg: "#f0f0f0",
  text: "#111111", muted: "#888888", dimmer: "#e2e2e2",
  inkSoft: "#333333", inkMuted: "#555555",
  tintMd: "rgba(0,0,0,0.05)", tintHi: "rgba(0,0,0,0.03)",
  danger: "#dc2626", blue: "#2563eb", purple: "#7c3aed", green: "#16a34a", orange: "#ea580c",
};

export let T = { ...TDark };

export let inp = {
  background: T.elevated, border: `1px solid ${T.border}`, color: T.text,
  borderRadius: 4, padding: "7px 10px", fontSize: 13, width: "100%",
  outline: "none", boxSizing: "border-box", fontFamily: "inherit",
};
export let btnPrimary = {
  padding: "7px 18px", borderRadius: 4, border: "none", cursor: "pointer",
  fontSize: 12, fontWeight: 700, background: T.gold, color: "#0b0b0d",
  letterSpacing: "0.05em", textTransform: "uppercase", outline: "none",
};
export let btnSecondary = {
  padding: "6px 12px", borderRadius: 4, cursor: "pointer",
  fontSize: 11, fontWeight: 500, background: "transparent",
  border: `1px solid ${T.border}`, color: T.muted, outline: "none",
};
export let btnDanger = { ...btnSecondary, color: T.danger + "bb", borderColor: T.danger + "44" };

export let cardStyle = {
  background: T.surface, border: `1px solid ${T.border}`,
  borderRadius: 8, padding: "13px 16px", marginBottom: 8,
  display: "flex", justifyContent: "space-between", alignItems: "flex-start",
  transition: "border-color 0.15s",
};

export function applyTheme(dark) {
  Object.assign(T, dark ? TDark : TLight);
  Object.assign(inp, { background: T.elevated, border: `1px solid ${T.border}`, color: T.text, fontFamily: F.sans });
  Object.assign(btnPrimary, { background: T.text, color: T.bg });
  Object.assign(btnSecondary, { border: `1px solid ${T.border}`, color: T.muted });
  Object.assign(btnDanger, { ...btnSecondary, color: T.danger + "bb", borderColor: T.danger + "44" });
  Object.assign(cardStyle, { background: T.surface, border: `1px solid ${T.border}`, boxShadow: dark ? "none" : "0 1px 3px rgba(0,0,0,0.06)" });
  document.body.style.background = T.bg;
  document.body.style.fontFamily = F.sans;
  document.body.style.color = T.text;
}

export const SettingsCtx = createContext(null);
export const useSettings = () => useContext(SettingsCtx);

export const MobileCtx = createContext(false);
export const useMobile = () => useContext(MobileCtx);
