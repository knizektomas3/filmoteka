import { useState } from "react";
import { T, F, useMobile } from "../theme";
import { fmtDate } from "../utils";
import {
  Rating, DashSectionHead, DashKV,
} from "./primitives";
import { FilmDetailModal } from "./FilmyTab";
import { SerialDetailModal } from "./SerialyTab";
import { OsobaDetailModal } from "./HerciTab";

export function DashboardTab({ filmy, serialy, herci, reziseri }) {
  const isMobile = useMobile();
  const [detail, setDetail] = useState(null);
  const [osobaModal, setOsobaModal] = useState(null);
  const now = new Date();
  const dayNames = ["Neděle","Pondělí","Úterý","Středa","Čtvrtek","Pátek","Sobota"];
  const monthNames = ["ledna","února","března","dubna","května","června","července","srpna","září","října","listopadu","prosince"];
  const dateStr = `${dayNames[now.getDay()]} ${now.getDate()}. ${monthNames[now.getMonth()]} ${now.getFullYear()}`;

  const currentMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  const currentYear = now.getFullYear().toString();
  const totalThisMonth = filmy.filter(f => f.datum?.startsWith(currentMonth)).length
    + serialy.filter(s => (s.konecSledovani || s.zacatekSledovani)?.startsWith(currentMonth)).length;
  const totalThisYear = filmy.filter(f => f.datum?.startsWith(currentYear)).length
    + serialy.filter(s => (s.konecSledovani || s.zacatekSledovani)?.startsWith(currentYear)).length;
  const allRated = [...filmy, ...serialy].filter(x => x.hodnoceni);
  const avgRating = allRated.length
    ? (allRated.reduce((s, x) => s + x.hodnoceni, 0) / allRated.length).toFixed(1)
    : "—";

  // Recent items
  const recent = [
    ...filmy.map(f => ({ ...f, _type: "film", _date: f.datum })),
    ...serialy.map(s => ({ ...s, _type: "serial", _date: s.konecSledovani || s.zacatekSledovani })),
  ].filter(x => x._date).sort((a, b) => b._date.localeCompare(a._date)).slice(0, 6);

  // Monthly activity — last 12 months
  const months = Array.from({ length: 12 }, (_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth() - 11 + i, 1);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    const label = d.toLocaleString("cs", { month: "short" }).slice(0, 2);
    const count = filmy.filter(f => f.datum?.startsWith(key)).length
      + serialy.filter(s => (s.konecSledovani || s.zacatekSledovani)?.startsWith(key)).length;
    return { key, label, count };
  });
  const maxCount = Math.max(...months.map(m => m.count), 1);

  // Top genres
  const genreCount = {};
  [...filmy, ...serialy].forEach(x => (x.zanry ?? []).forEach(g => { genreCount[g] = (genreCount[g] || 0) + 1; }));
  const topGenres = Object.entries(genreCount).sort((a, b) => b[1] - a[1]).slice(0, 5);
  const maxGenre = topGenres[0]?.[1] || 1;
  const totalItems = filmy.length + serialy.length || 1;

  // Top režiséři
  const topReziseri = reziseri
    .map(r => ({ ...r, count: filmy.filter(f => (f.reziserIds ?? []).includes(r.id)).length }))
    .filter(r => r.count > 0)
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);
  const maxReziser = topReziseri[0]?.count || 1;

  // Top herci
  const topHerci = herci
    .map(h => ({ ...h, count: filmy.filter(f => (f.herciIds ?? []).includes(h.id)).length + serialy.filter(s => (s.herciIds ?? []).includes(h.id)).length }))
    .filter(h => h.count > 0)
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);
  const maxHerec = topHerci[0]?.count || 1;

  // Filmy roku
  const filmyRoku = filmy
    .filter(f => f.filmRoku)
    .sort((a, b) => (parseInt(b.rok) || 0) - (parseInt(a.rok) || 0));

  // Filmový streak
  const allViewDates = new Set([
    ...filmy.map(f => f.datum).filter(Boolean),
    ...serialy.map(s => s.konecSledovani || s.zacatekSledovani).filter(Boolean),
  ]);
  const sortedDates = Array.from(allViewDates).sort();

  const calcStreak = (fromDate) => {
    let streak = 0;
    let d = new Date(fromDate);
    while (true) {
      const key = d.toISOString().slice(0, 10);
      if (!allViewDates.has(key)) break;
      streak++;
      d.setDate(d.getDate() - 1);
    }
    return streak;
  };

  const todayStr = new Date().toISOString().slice(0, 10);
  const yesterdayStr = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
  const currentStreak = allViewDates.has(todayStr)
    ? calcStreak(todayStr)
    : allViewDates.has(yesterdayStr)
      ? calcStreak(yesterdayStr)
      : 0;

  const longestStreak = sortedDates.reduce((max, d) => Math.max(max, calcStreak(d)), 0);

  return (
    <div>
      {/* Masthead */}
      <div style={{
        display: "grid", gridTemplateColumns: isMobile ? "1fr" : "1fr auto",
        alignItems: "flex-end", gap: 32,
        paddingBottom: 24, marginBottom: 32,
        borderBottom: `1px solid ${T.border}`,
      }}>
        <div>
          <div style={{ fontFamily: F.mono, fontSize: 11, color: T.muted, letterSpacing: "0.18em", textTransform: "uppercase", marginBottom: 10 }}>
            {dateStr}
          </div>

          <div style={{ maxWidth: 500, fontSize: 15, color: T.inkSoft, lineHeight: 1.55 }}>
            Ve sbírce je <strong style={{ color: T.text }}>{filmy.length} filmů</strong> a <strong style={{ color: T.text }}>{serialy.length} seriálů</strong>. Průměrné hodnocení <strong style={{ color: T.text }}>{avgRating}</strong>.
            {currentStreak > 1 && (
              <span> Aktuální streak: <strong style={{ color: T.gold }}>🔥 {currentStreak} dní</strong>.</span>
            )}
          </div>
        </div>
        {!isMobile && (
          <div style={{ display: "flex", gap: 40, alignItems: "flex-end" }}>
            <DashKV label={now.toLocaleString("cs", { month: "long" })} value={totalThisMonth} suffix="položek" />
            <DashKV label={`Rok ${currentYear}`} value={totalThisYear} suffix="položek" />
            <DashKV label="Průměr" value={avgRating} suffix="/10" />
            {currentStreak > 1 && <DashKV label="Streak" value={`🔥 ${currentStreak}`} suffix="dní" />}
          </div>
        )}
      </div>

      {/* 2-col */}
      <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : "1.55fr 1fr", gap: 44 }}>
        {/* LEFT — nedávno zhlédnuté */}
        <div>
          <DashSectionHead title="Naposledy zhlédnuté" meta={`${recent.length} záznamů`} />
          {recent.length === 0 && <div style={{ fontFamily: F.mono, fontSize: 12, color: T.muted }}>Žádné záznamy.</div>}
          {recent.map((item, i) => (
            <div key={item.id + item._type} style={{
              display: "grid", gridTemplateColumns: "54px 1fr 80px",
              gap: 16, padding: "13px 0",
              borderBottom: `1px solid ${T.border}`,
              alignItems: "baseline",
            }}>
              <div style={{ fontFamily: F.mono, fontSize: 11, color: T.muted }}>{fmtDate(item._date).slice(0, 5)}</div>
              <div>
                <div style={{ display: "flex", alignItems: "baseline", gap: 8, flexWrap: "wrap" }}>
                  <span onClick={() => setDetail(item)} style={{ fontFamily: F.display, fontSize: 17, fontWeight: 500, color: T.text, letterSpacing: "-0.02em", cursor: "pointer" }} onMouseEnter={e => e.target.style.color=T.gold} onMouseLeave={e => e.target.style.color=T.text}>{item.nazev}</span>
                  {item.rok && <span style={{ fontFamily: F.mono, fontSize: 10, color: T.muted }}>{item.rok}</span>}
                  {item._type === "serial" && <span style={{ fontFamily: F.mono, fontSize: 9, color: T.muted, letterSpacing: "0.1em" }}>seriál</span>}
                  {item.rewatch && <span style={{ fontFamily: F.mono, fontSize: 9, color: T.muted, letterSpacing: "0.1em" }}>↺ rw</span>}
                  {item.doporuceni && <span style={{ fontFamily: F.mono, fontSize: 9, color: T.gold, letterSpacing: "0.1em" }}>★ rec</span>}
                </div>
                <div style={{ fontFamily: F.mono, fontSize: 10, color: T.muted, marginTop: 3 }}>
                  {item.platforma}{item.zanry?.length ? ` · ${item.zanry.slice(0, 2).join(", ")}` : ""}
                </div>
              </div>
              <div style={{ textAlign: "right" }}><Rating value={item.hodnoceni} /></div>
            </div>
          ))}
          {filmyRoku.length > 0 && (
            <div style={{ marginTop: 32 }}>
              <DashSectionHead title="Filmy roku" meta={`${filmyRoku.length} ${filmyRoku.length === 1 ? "film" : "filmy"}`} />
              {filmyRoku.map((f, i) => (
                <div key={f.id} onClick={() => setDetail({ ...f, _type: "film" })} style={{
                  display: "grid", gridTemplateColumns: "44px 1fr 36px",
                  gap: 12, padding: "11px 0",
                  borderBottom: i < filmyRoku.length - 1 ? `1px solid ${T.border}` : "none",
                  alignItems: "baseline", cursor: "pointer",
                }}
                  onMouseEnter={e => e.currentTarget.style.background = T.elevated}
                  onMouseLeave={e => e.currentTarget.style.background = "transparent"}
                >
                  <div style={{ fontFamily: F.mono, fontSize: 11, color: T.muted }}>
                    {f.rok || f.datum?.slice(0, 4)}
                  </div>
                  <div style={{ fontFamily: F.display, fontSize: 15, fontWeight: 500, color: T.text, letterSpacing: "-0.01em" }}>
                    {f.ceskyNazev || f.nazev}
                    <span style={{ fontFamily: F.mono, fontSize: 9, color: T.gold, marginLeft: 6 }}>⭐</span>
                  </div>
                  <div style={{ textAlign: "right" }}><Rating value={f.hodnoceni} /></div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* RIGHT */}
        <div>
          {/* Aktivita */}
          <div style={{ marginBottom: 32 }}>
            <DashSectionHead title="Aktivita" meta="12 měsíců" tight />
            <div style={{ display: "flex", alignItems: "flex-end", gap: 5, height: 88, borderBottom: `1px solid ${T.border}`, paddingBottom: 4 }}>
              {months.map((m, i) => {
                const isLast = i === months.length - 1;
                return (
                  <div key={m.key} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "flex-end", gap: 4 }}>
                    {m.count > 0 && <div style={{ fontFamily: F.mono, fontSize: 9, color: isLast ? T.gold : T.muted, fontWeight: isLast ? 600 : 400 }}>{m.count}</div>}
                    <div style={{ width: "100%", height: `${Math.max((m.count / maxCount) * 68, m.count ? 3 : 0)}px`, background: isLast ? T.gold : T.text }} />
                  </div>
                );
              })}
            </div>
            <div style={{ display: "flex", gap: 5, marginTop: 6 }}>
              {months.map((m, i) => (
                <div key={m.key} style={{ flex: 1, fontFamily: F.mono, fontSize: 9, color: i === 11 ? T.gold : T.muted, textAlign: "center" }}>{m.label}</div>
              ))}
            </div>
          </div>

          {/* Žánry */}
          {topGenres.length > 0 && (
            <div style={{ marginBottom: 32 }}>
              <DashSectionHead title="Žánry" meta="Top 5" tight />
              {topGenres.map(([genre, count], i) => (
                <div key={genre} style={{
                  display: "grid", gridTemplateColumns: "88px 1fr 30px 38px",
                  gap: 10, padding: "7px 0", alignItems: "center",
                  borderBottom: i < topGenres.length - 1 ? `1px solid ${T.border}` : "none",
                }}>
                  <span style={{ fontFamily: F.display, fontSize: 14, fontWeight: 500, color: T.text, letterSpacing: "-0.01em" }}>{genre}</span>
                  <div style={{ height: 3, background: T.border, position: "relative" }}>
                    <div style={{ position: "absolute", inset: 0, width: `${(count / maxGenre) * 100}%`, background: i === 0 ? T.gold : T.text }} />
                  </div>
                  <span style={{ fontFamily: F.mono, fontSize: 11, color: T.text, textAlign: "right" }}>{count}</span>
                  <span style={{ fontFamily: F.mono, fontSize: 10, color: T.muted, textAlign: "right" }}>{Math.round((count / totalItems) * 100)}%</span>
                </div>
              ))}
            </div>
          )}

          {/* Top režiséři */}
          {topReziseri.length > 0 && (
            <div style={{ marginBottom: 32 }}>
              <DashSectionHead title="Režiséři" meta="Top 5" tight />
              {topReziseri.map((r, i) => (
                <div key={r.id} style={{
                  display: "grid", gridTemplateColumns: "1fr 1fr 28px",
                  gap: 10, padding: "7px 0", alignItems: "center",
                  borderBottom: i < topReziseri.length - 1 ? `1px solid ${T.border}` : "none",
                }}>
                  <span onClick={() => setOsobaModal({ osoba: r, showNeoblibeny: false })} style={{ fontFamily: F.display, fontSize: 14, fontWeight: 500, color: T.text, letterSpacing: "-0.01em", cursor: "pointer" }} onMouseEnter={e => e.target.style.color=T.gold} onMouseLeave={e => e.target.style.color=T.text}>{r.jmeno}</span>
                  <div style={{ height: 3, background: T.border, position: "relative" }}>
                    <div style={{ position: "absolute", inset: 0, width: `${(r.count / maxReziser) * 100}%`, background: i === 0 ? T.gold : T.text }} />
                  </div>
                  <span style={{ fontFamily: F.mono, fontSize: 11, color: T.text, textAlign: "right" }}>{r.count}</span>
                </div>
              ))}
            </div>
          )}

          {/* Top herci */}
          {topHerci.length > 0 && (
            <div>
              <DashSectionHead title="Herci" meta="Top 5" tight />
              {topHerci.map((h, i) => (
                <div key={h.id} style={{
                  display: "grid", gridTemplateColumns: "1fr 1fr 28px",
                  gap: 10, padding: "7px 0", alignItems: "center",
                  borderBottom: i < topHerci.length - 1 ? `1px solid ${T.border}` : "none",
                }}>
                  <span onClick={() => setOsobaModal({ osoba: h, showNeoblibeny: true })} style={{ fontFamily: F.display, fontSize: 14, fontWeight: 500, color: T.text, letterSpacing: "-0.01em", cursor: "pointer" }} onMouseEnter={e => e.target.style.color=T.gold} onMouseLeave={e => e.target.style.color=T.text}>{h.jmeno}</span>
                  <div style={{ height: 3, background: T.border, position: "relative" }}>
                    <div style={{ position: "absolute", inset: 0, width: `${(h.count / maxHerec) * 100}%`, background: i === 0 ? T.gold : T.text }} />
                  </div>
                  <span style={{ fontFamily: F.mono, fontSize: 11, color: T.text, textAlign: "right" }}>{h.count}</span>
                </div>
              ))}
            </div>
          )}
          {longestStreak > 1 && (
            <div style={{ marginTop: 32 }}>
              <DashSectionHead title="Streaky" meta="po sobě jdoucí dny" tight />
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginTop: 8 }}>
                <div>
                  <div style={{ fontFamily: F.mono, fontSize: 10, color: T.muted, marginBottom: 4 }}>Aktuální</div>
                  <div style={{ fontFamily: F.display, fontSize: 24, fontWeight: 700, color: currentStreak > 1 ? T.gold : T.muted }}>{currentStreak > 0 ? `🔥 ${currentStreak}` : "—"}</div>
                </div>
                <div>
                  <div style={{ fontFamily: F.mono, fontSize: 10, color: T.muted, marginBottom: 4 }}>Nejdelší</div>
                  <div style={{ fontFamily: F.display, fontSize: 24, fontWeight: 700, color: T.text }}>{longestStreak}</div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
      {detail && detail._type === "film" && <FilmDetailModal film={detail} filmy={filmy} herci={herci} reziseri={reziseri} onClose={() => setDetail(null)} onEdit={() => {}} isAdmin={false} />}
      {detail && detail._type === "serial" && <SerialDetailModal serial={detail} serialy={serialy} herci={herci} onClose={() => setDetail(null)} onEdit={() => {}} isAdmin={false} />}
      {osobaModal && <OsobaDetailModal osoba={osobaModal.osoba} filmy={filmy} serialy={serialy} herci={herci} reziseri={reziseri} onClose={() => setOsobaModal(null)} onToggle={() => {}} showNeoblibeny={osobaModal.showNeoblibeny} />}
    </div>
  );
}
