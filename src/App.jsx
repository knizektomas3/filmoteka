import { useState, useEffect } from "react";
import { supabase } from "./lib/supabase";
import { T, F, applyTheme, SettingsCtx, MobileCtx } from "./theme";
import { TABS, PLATFORMY, NARODNOSTI } from "./constants";
import { useLS, useIsMobile } from "./hooks";
import { stahnoutZalohu } from "./utils";

import { FilmyTab } from "./components/FilmyTab";
import { FilmDetailModal } from "./components/FilmyTab";
import { SerialyTab } from "./components/SerialyTab";
import { HerciTab } from "./components/HerciTab";
import { ReziseriTab } from "./components/ReziseriTab";
import { DashboardTab } from "./components/DashboardTab";
import { BilanceFilmyTab, BilanceSerialyTab } from "./components/BilanceTab";
import { RokVCislech } from "./components/RokVCislech";
import { WatchlistTab } from "./components/WatchlistTab";
import { Top10Tab } from "./components/Top10Tab";
import { LoginModal, ResetPasswordModal, SettingsModal } from "./components/AuthModals";

export default function App() {
  const [filmy, setFilmy] = useState([]);
  const [serialy, setSerialy] = useState([]);
  const [herci, setHerci] = useState([]);
  const [reziseri, setReziseri] = useState([]);
  const [watchlist, setWatchlist] = useState([]);
  const [top10Ids, setTop10Ids] = useState([]);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState(null);
  const [session, setSession] = useState(null);
  const [loginModal, setLoginModal] = useState(false);
  const [settingsModal, setSettingsModal] = useState(false);
  const [platformy, setPlatformyState] = useState(PLATFORMY);
  const [narodnosti, setNarodnostiState] = useState(NARODNOSTI);
  const setPlatformy = (vals) => {
    setPlatformyState(vals);
    if (!session) return;
    supabase.from("nastaveni").upsert({ user_id: session.user.id, platformy: vals }, { onConflict: "user_id" }).catch(err => console.error("Nastavení:", err));
  };
  const setNarodnosti = (vals) => {
    setNarodnostiState(vals);
    if (!session) return;
    supabase.from("nastaveni").upsert({ user_id: session.user.id, narodnosti: vals }, { onConflict: "user_id" }).catch(err => console.error("Nastavení:", err));
  };
  const [resetModal, setResetModal] = useState(() => {
    const h = window.location.hash;
    const q = window.location.search;
    return h.includes("type=recovery") || q.includes("type=recovery");
  });
  const [tab, setTab] = useState("dashboard");
  const [deepLinkFilmId] = useState(() => new URLSearchParams(window.location.search).get("film"));
  const [deepLinkFilm, setDeepLinkFilm] = useState(null);
  const [darkMode, setDarkMode] = useLS("wl_theme_dark", true);

  applyTheme(darkMode);

  useEffect(() => {
    document.body.style.margin = "0";
    document.body.style.background = T.bg;

    const fetchAllRows = async (table) => {
      const PAGE = 1000;
      let all = [];
      let from = 0;
      while (true) {
        const { data, error } = await supabase.from(table).select("*").range(from, from + PAGE - 1);
        if (error) throw error;
        all = all.concat(data ?? []);
        if (!data || data.length < PAGE) break;
        from += PAGE;
      }
      return { data: all };
    };

    const fetchAll = (opts = {}) => {
      const timeout = new Promise((_, reject) => setTimeout(() => reject(new Error("Timeout načítání (15s)")), 15000));
      return Promise.race([
        Promise.all([
          fetchAllRows("herci"),
          fetchAllRows("reziseri"),
          fetchAllRows("filmy"),
          fetchAllRows("serialy"),
          fetchAllRows("watchlist"),
          supabase.from("nastaveni").select("*").maybeSingle(),
        ]).then(([h, r, f, s, w, n]) => {
          setHerci(h.data ?? []);
          setReziseri(r.data ?? []);
          const filmy = f.data ?? [];
          setFilmy(filmy);
          setSerialy(s.data ?? []);
          setWatchlist(w.data ?? []);
          if (n.data) {
            if (n.data.platformy?.length) setPlatformyState(n.data.platformy);
            if (n.data.narodnosti?.length) setNarodnostiState(n.data.narodnosti);
            if (n.data?.top10?.length) setTop10Ids(n.data.top10);
          }
          if (!opts.silent) {
            setLoading(false);
            if (deepLinkFilmId) {
              const film = filmy.find(x => x.id === deepLinkFilmId);
              if (film) { setTab("filmy"); setDeepLinkFilm(film); }
            }
          }
        }),
        timeout
      ]);
    };

    const clearData = () => {
      setFilmy([]); setSerialy([]); setHerci([]); setReziseri([]);
      setWatchlist([]); setTop10Ids([]);
    };

    // Auth
    let sessionInitialized = false;
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      sessionInitialized = true;
    });
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, s) => {
      setSession(s);
      if (event === "SIGNED_IN" && sessionInitialized) {
        clearData();
        setLoading(true);
        fetchAll().catch(err => {
          console.error("Chyba načítání dat:", err);
          setLoading(false);
          setFetchError("Nepodařilo se načíst data. Zkontroluj připojení.");
        });
      } else if (event === "SIGNED_OUT") {
        clearData();
      }
      if (event === "PASSWORD_RECOVERY") setResetModal(true);
    });

    // 1) Okamžitý fetch – data se zobrazí co nejdříve
    fetchAll().catch(err => {
      console.error("Chyba načítání dat:", err);
      setLoading(false);
      setFetchError("Nepodařilo se načíst data. Zkontroluj připojení.");
    });

    // 2) Real-time subscription – po navázání spojení proběhne refresh aby se
    //    eliminovala případná race condition (eventy přijaté mezi fetchem a subscribe)
    const realtimeChannel = supabase
      .channel("db-changes")
      .on("postgres_changes", { event: "*", schema: "public", table: "filmy" }, payload => {
        if (payload.eventType === "INSERT") setFilmy(fs => fs.some(f => f.id === payload.new.id) ? fs : [payload.new, ...fs]);
        else if (payload.eventType === "UPDATE") setFilmy(fs => fs.map(f => f.id === payload.new.id ? payload.new : f));
        else if (payload.eventType === "DELETE") setFilmy(fs => fs.filter(f => f.id !== payload.old.id));
      })
      .on("postgres_changes", { event: "*", schema: "public", table: "serialy" }, payload => {
        if (payload.eventType === "INSERT") setSerialy(ss => ss.some(s => s.id === payload.new.id) ? ss : [payload.new, ...ss]);
        else if (payload.eventType === "UPDATE") setSerialy(ss => ss.map(s => s.id === payload.new.id ? payload.new : s));
        else if (payload.eventType === "DELETE") setSerialy(ss => ss.filter(s => s.id !== payload.old.id));
      })
      .on("postgres_changes", { event: "*", schema: "public", table: "herci" }, payload => {
        if (payload.eventType === "INSERT") setHerci(hs => hs.some(h => h.id === payload.new.id) ? hs : [payload.new, ...hs]);
        else if (payload.eventType === "UPDATE") setHerci(hs => hs.map(h => h.id === payload.new.id ? payload.new : h));
        else if (payload.eventType === "DELETE") setHerci(hs => hs.filter(h => h.id !== payload.old.id));
      })
      .on("postgres_changes", { event: "*", schema: "public", table: "reziseri" }, payload => {
        if (payload.eventType === "INSERT") setReziseri(rs => rs.some(r => r.id === payload.new.id) ? rs : [payload.new, ...rs]);
        else if (payload.eventType === "UPDATE") setReziseri(rs => rs.map(r => r.id === payload.new.id ? payload.new : r));
        else if (payload.eventType === "DELETE") setReziseri(rs => rs.filter(r => r.id !== payload.old.id));
      })
      .on("postgres_changes", { event: "*", schema: "public", table: "watchlist" }, payload => {
        if (payload.eventType === "INSERT") setWatchlist(ws => ws.some(w => w.id === payload.new.id) ? ws : [payload.new, ...ws]);
        else if (payload.eventType === "UPDATE") setWatchlist(ws => ws.map(w => w.id === payload.new.id ? payload.new : w));
        else if (payload.eventType === "DELETE") setWatchlist(ws => ws.filter(w => w.id !== payload.old.id));
      })
      .on("postgres_changes", { event: "UPDATE", schema: "public", table: "nastaveni" }, payload => {
        const d = payload.new;
        if (d.platformy?.length) setPlatformyState(d.platformy);
        if (d.narodnosti?.length) setNarodnostiState(d.narodnosti);
        if (d.top10) setTop10Ids(d.top10);
      })
      .subscribe((status) => {
        if (status === "SUBSCRIBED") fetchAll({ silent: true }).catch(err => console.error("Realtime refresh selhal:", err));
      });

    return () => {
      subscription.unsubscribe();
      supabase.removeChannel(realtimeChannel);
    };
  }, []);

  const setTop10 = async (ids) => {
    setTop10Ids(ids);
    if (!session) return;
    const { error } = await supabase.from("nastaveni").upsert({ user_id: session.user.id, top10: ids }, { onConflict: "user_id" });
    if (error) alert("Top 10 se nepodařilo uložit: " + error.message);
  };

  const isMobile = useIsMobile();
  const isAdmin = !!session;
  const counts = { filmy: filmy.length, serialy: serialy.length, herci: herci.length, reziseri: reziseri.length, watchlist: watchlist.length };

  return (
    <SettingsCtx.Provider value={{ platformy, setPlatformy, narodnosti, setNarodnosti }}>
    <MobileCtx.Provider value={isMobile}>
    <div style={{ background: T.bg, minHeight: "100vh", color: T.text, fontFamily: F.sans, fontSize: 13 }}>
      {/* Navigace */}
      <div style={{ borderBottom: `1px solid ${T.border}`, background: T.surface, position: "sticky", top: 0, zIndex: 100, boxShadow: "0 1px 8px rgba(0,0,0,0.12)" }}>
        {/* Horní lišta: wordmark + akce */}
        <div style={{ padding: isMobile ? "0 14px" : "0 28px", display: "flex", alignItems: "center", height: isMobile ? 46 : 54, gap: 8 }}>
          {/* Wordmark */}
          <div style={{ display: "flex", alignItems: "center", gap: 8, flexShrink: 0 }}>
            <div style={{ width: 8, height: 8, background: T.text, borderRadius: "50%" }} />
            <div style={{ fontFamily: F.display, fontSize: isMobile ? 15 : 17, fontWeight: 500, color: T.text, letterSpacing: "-0.025em", lineHeight: 1 }}>
              Filmotéka
            </div>
          </div>

          <div style={{ flex: 1 }} />
          <button onClick={() => setDarkMode(d => !d)} title={darkMode ? "Světlý režim" : "Tmavý režim"}
            style={{ background: "none", border: "none", cursor: "pointer", color: T.muted, fontSize: 15, padding: "0 6px", display: "flex", alignItems: "center" }}
          >{darkMode ? "☀️" : "🌙"}</button>
          {isAdmin
            ? <>
                <button onClick={stahnoutZalohu} title="Stáhnout zálohu" style={{ background: "none", border: "none", cursor: "pointer", color: T.muted, fontSize: 14, padding: "0 4px", display: "flex", alignItems: "center" }}>💾</button>
                <button onClick={() => setSettingsModal(true)} title="Nastavení dropdownů" style={{ background: "none", border: "none", cursor: "pointer", color: T.muted, fontSize: 15, padding: "0 4px", display: "flex", alignItems: "center" }}>⚙️</button>
                <button onClick={() => supabase.auth.signOut()} style={{ background: "none", border: "none", cursor: "pointer", color: T.muted, fontFamily: F.mono, fontSize: 10, letterSpacing: "0.08em", padding: "0 8px" }}>odhlásit</button>
              </>
            : <button onClick={() => setLoginModal(true)} style={{ background: "none", border: "none", cursor: "pointer", color: T.muted, fontFamily: F.mono, fontSize: 10, letterSpacing: "0.08em", padding: "0 8px" }}>přihlásit</button>
          }
        </div>
        {/* Taby */}
        <div style={{ display: "flex", overflowX: "auto", scrollbarWidth: "none", borderTop: "none", padding: isMobile ? "4px 6px" : "4px 20px", gap: 2 }}>
          {TABS.map(t => (
            <button key={t.id} onClick={() => setTab(t.id)} style={{
              background: tab === t.id ? T.text : "transparent",
              border: "none", cursor: "pointer", flexShrink: 0,
              padding: isMobile ? "5px 10px" : "6px 14px",
              borderRadius: 6,
              fontFamily: F.sans, fontSize: isMobile ? 12 : 13, fontWeight: tab === t.id ? 600 : 500,
              color: tab === t.id ? T.bg : T.muted,
              display: "flex", alignItems: "center", gap: 5,
              height: isMobile ? 36 : 42, whiteSpace: "nowrap",
              letterSpacing: "-0.005em",
              transition: "background 0.15s",
            }}>
              {t.label}
              {counts[t.id] != null && counts[t.id] > 0 && (
                <span style={{ fontFamily: F.mono, fontSize: 9, color: "inherit", opacity: 0.6 }}>{counts[t.id]}</span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Obsah */}
      <div style={{ maxWidth: 980, margin: "0 auto", padding: isMobile ? "14px 12px" : "28px 24px" }}>
        {loading && <div style={{ textAlign: "center", color: T.muted, padding: "80px 0", fontSize: 14 }}>Načítám...</div>}
        {!loading && fetchError && <div style={{ textAlign: "center", color: T.danger, padding: "80px 0", fontSize: 14 }}>{fetchError}</div>}
        <div style={{ display: loading || fetchError ? "none" : undefined }}>
          <div style={{ display: tab === "dashboard" ? undefined : "none" }}><DashboardTab filmy={filmy} serialy={serialy} herci={herci} reziseri={reziseri} /></div>
          <div style={{ display: tab === "filmy" ? undefined : "none" }}><FilmyTab filmy={filmy} setFilmy={setFilmy} herci={herci} reziseri={reziseri} isAdmin={isAdmin} userId={session?.user?.id} /></div>
          <div style={{ display: tab === "serialy" ? undefined : "none" }}><SerialyTab serialy={serialy} setSerialy={setSerialy} herci={herci} isAdmin={isAdmin} userId={session?.user?.id} /></div>
          <div style={{ display: tab === "herci" ? undefined : "none" }}><HerciTab herci={herci} setHerci={setHerci} filmy={filmy} serialy={serialy} reziseri={reziseri} isAdmin={isAdmin} userId={session?.user?.id} /></div>
          <div style={{ display: tab === "reziseri" ? undefined : "none" }}><ReziseriTab reziseri={reziseri} setReziseri={setReziseri} filmy={filmy} herci={herci} isAdmin={isAdmin} userId={session?.user?.id} /></div>
          <div style={{ display: tab === "bilance-filmy" ? undefined : "none" }}><BilanceFilmyTab filmy={filmy} /></div>
          <div style={{ display: tab === "bilance-serialy" ? undefined : "none" }}><BilanceSerialyTab serialy={serialy} /></div>
          <div style={{ display: tab === "rok-v-cislech" ? undefined : "none" }}><RokVCislech filmy={filmy} serialy={serialy} herci={herci} reziseri={reziseri} /></div>
          <div style={{ display: tab === "watchlist" ? undefined : "none" }}><WatchlistTab watchlist={watchlist} setWatchlist={setWatchlist} herci={herci} reziseri={reziseri} setFilmy={setFilmy} setSerialy={setSerialy} isAdmin={isAdmin} userId={session?.user?.id} /></div>
          <div style={{ display: tab === "top10" ? undefined : "none" }}><Top10Tab filmy={filmy} reziseri={reziseri} top10Ids={top10Ids} setTop10={setTop10} isAdmin={isAdmin} /></div>
        </div>
      </div>

      {deepLinkFilm && <FilmDetailModal film={deepLinkFilm} filmy={filmy} herci={herci} reziseri={reziseri} onClose={() => setDeepLinkFilm(null)} onEdit={() => {}} isAdmin={false} />}
      <LoginModal open={loginModal} onClose={() => setLoginModal(false)} />
      <ResetPasswordModal open={resetModal} onDone={() => setResetModal(false)} />
      <SettingsModal open={settingsModal} onClose={() => setSettingsModal(false)} />
    </div>
    </MobileCtx.Provider>
    </SettingsCtx.Provider>
  );
}
