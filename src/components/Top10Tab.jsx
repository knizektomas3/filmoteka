import { useState, useMemo } from "react";
import { T, F, useMobile } from "../theme";
import { FilmDetailModal } from "./FilmyTab";

export function Top10Tab({ filmy, reziseri = [], top10Ids, setTop10, isAdmin }) {
  const isMobile = useMobile();
  const [q, setQ] = useState("");
  const [detail, setDetail] = useState(null);
  const [dragIdx, setDragIdx] = useState(null);
  const [dragOverIdx, setDragOverIdx] = useState(null);

  const top10 = useMemo(
    () => top10Ids.map(id => filmy.find(f => f.id === id)).filter(Boolean),
    [top10Ids, filmy]
  );

  const searchResults = useMemo(() => {
    if (!q.trim()) return [];
    return filmy
      .filter(f => !top10Ids.includes(f.id) && f.nazev?.toLowerCase().includes(q.toLowerCase()))
      .slice(0, 8);
  }, [q, filmy, top10Ids]);

  const addFilm = (film) => {
    if (top10Ids.length >= 10) return;
    setTop10([...top10Ids, film.id]);
    setQ("");
  };

  const removeFilm = (id) => setTop10(top10Ids.filter(x => x !== id));

  // Drag & drop
  const onDragStart = (i) => setDragIdx(i);
  const onDragOver = (e, i) => { e.preventDefault(); setDragOverIdx(i); };
  const onDrop = (i) => {
    if (dragIdx === null || dragIdx === i) { setDragIdx(null); setDragOverIdx(null); return; }
    const next = [...top10Ids];
    const [moved] = next.splice(dragIdx, 1);
    next.splice(i, 0, moved);
    setTop10(next);
    setDragIdx(null);
    setDragOverIdx(null);
  };

  const ratingColor = (v) => v >= 8 ? T.green : v >= 6 ? T.text : v >= 4 ? T.orange : T.danger;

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
          <div style={{ fontFamily: F.mono, fontSize: 11, color: T.muted, letterSpacing: "0.18em", textTransform: "uppercase", marginBottom: 8 }}>
            Osobní výběr
          </div>
          <h1 style={{ margin: 0, fontFamily: F.sans, fontSize: isMobile ? 26 : 32, fontWeight: 700, color: T.text, letterSpacing: "-0.025em", lineHeight: 1.1 }}>
            Top 10
          </h1>
        </div>
        <div style={{ fontFamily: F.mono, fontSize: 12, color: T.muted }}>
          {top10.length}/10
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : "1fr 320px", gap: 48, alignItems: "flex-start" }}>
        {/* LEFT — seznam */}
        <div>
          {top10.length === 0 && (
            <div style={{ fontFamily: F.mono, fontSize: 13, color: T.muted, padding: "40px 0", textAlign: "center" }}>
              {isAdmin ? "Přidej filmy pomocí vyhledávání →" : "Seznam je prázdný."}
            </div>
          )}
          {top10.map((film, i) => (
            <div
              key={film.id}
              draggable={isAdmin}
              onDragStart={() => onDragStart(i)}
              onDragOver={e => onDragOver(e, i)}
              onDrop={() => onDrop(i)}
              onDragEnd={() => { setDragIdx(null); setDragOverIdx(null); }}
              style={{
                display: "grid",
                gridTemplateColumns: isMobile ? "36px 1fr auto" : "52px 1fr 60px auto",
                gap: 16, padding: "14px 12px",
                borderBottom: `1px solid ${T.border}`,
                borderTop: dragOverIdx === i && dragIdx !== i ? `2px solid ${T.gold}` : "none",
                background: dragIdx === i ? T.elevated : "transparent",
                cursor: isAdmin ? "grab" : "default",
                alignItems: "center",
                transition: "background 0.1s",
              }}
            >
              {/* Číslo */}
              <div style={{
                fontFamily: F.display, fontWeight: 800, letterSpacing: "-0.04em", lineHeight: 1,
                fontSize: i === 0 ? 36 : i < 3 ? 28 : 20,
                color: i === 0 ? T.gold : i < 3 ? T.text : T.muted,
              }}>
                {i + 1}
              </div>
              {/* Název */}
              <div>
                <div
                  onClick={() => setDetail(film)}
                  style={{ fontFamily: F.display, fontSize: isMobile ? 15 : 18, fontWeight: 600, color: T.text, letterSpacing: "-0.02em", cursor: "pointer" }}
                  onMouseEnter={e => e.target.style.color = T.gold}
                  onMouseLeave={e => e.target.style.color = T.text}
                >
                  {film.ceskyNazev || film.nazev}
                </div>
                {film.ceskyNazev && film.ceskyNazev !== film.nazev && (
                  <div style={{ fontFamily: F.sans, fontSize: 11, color: T.muted, fontStyle: "italic" }}>{film.nazev}</div>
                )}
                <div style={{ fontFamily: F.mono, fontSize: 10, color: T.muted, marginTop: 2 }}>
                  {[film.rok, reziseri.filter(r => (film.reziserIds ?? []).includes(r.id)).map(r => r.jmeno).join(", ") || null, (film.zanry ?? []).slice(0, 2).join(", ")].filter(Boolean).join(" · ")}
                </div>
              </div>
              {/* Hodnocení */}
              {!isMobile && (
                <div style={{ fontFamily: F.display, fontSize: 20, fontWeight: 700, color: film.hodnoceni ? ratingColor(film.hodnoceni) : T.muted, textAlign: "center" }}>
                  {film.hodnoceni ?? "—"}
                </div>
              )}
              {/* Akce */}
              {isAdmin && (
                <button
                  onClick={() => removeFilm(film.id)}
                  style={{ background: "none", border: "none", cursor: "pointer", color: T.muted, fontSize: 16, padding: "0 4px", lineHeight: 1 }}
                  title="Odebrat"
                >×</button>
              )}
            </div>
          ))}
        </div>

        {/* RIGHT — vyhledávání (jen admin) */}
        {isAdmin && (
          <div style={{ position: isMobile ? "static" : "sticky", top: 80 }}>
            <div style={{ fontFamily: F.mono, fontSize: 10, color: T.muted, letterSpacing: "0.12em", textTransform: "uppercase", marginBottom: 10 }}>
              {top10.length < 10 ? "Přidat film" : "Naplněno (max 10)"}
            </div>
            {top10.length < 10 && (
              <div style={{ position: "relative" }}>
                <input
                  value={q}
                  onChange={e => setQ(e.target.value)}
                  placeholder="Hledat v Filmech..."
                  style={{
                    width: "100%", boxSizing: "border-box",
                    background: T.elevated, border: `1px solid ${T.border}`,
                    color: T.text, borderRadius: 4, padding: "8px 12px",
                    fontSize: 13, outline: "none", fontFamily: "inherit",
                  }}
                />
                {searchResults.length > 0 && (
                  <div style={{
                    position: "absolute", top: "calc(100% + 4px)", left: 0, right: 0,
                    background: T.elevated, border: `1px solid ${T.border}`,
                    borderRadius: 6, zIndex: 200, boxShadow: "0 8px 24px rgba(0,0,0,0.4)",
                  }}>
                    {searchResults.map(film => (
                      <div
                        key={film.id}
                        onClick={() => addFilm(film)}
                        style={{ padding: "10px 14px", cursor: "pointer", borderBottom: `1px solid ${T.border}` }}
                        onMouseEnter={e => e.currentTarget.style.background = T.surface}
                        onMouseLeave={e => e.currentTarget.style.background = "transparent"}
                      >
                        <div style={{ fontFamily: F.display, fontSize: 14, fontWeight: 500, color: T.text }}>{film.nazev}</div>
                        <div style={{ fontFamily: F.mono, fontSize: 10, color: T.muted }}>
                          {[film.rok, reziseri.filter(r => (film.reziserIds ?? []).includes(r.id)).map(r => r.jmeno).join(", ") || null].filter(Boolean).join(" · ")}
                          {film.hodnoceni ? ` · ${film.hodnoceni}/10` : ""}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
            <div style={{ fontFamily: F.mono, fontSize: 11, color: T.muted, marginTop: 14, lineHeight: 1.6 }}>
              Pořadí měníš přetažením (drag & drop).
            </div>
          </div>
        )}
      </div>

      {detail && (
        <FilmDetailModal
          film={detail}
          filmy={filmy}
          herci={[]}
          reziseri={[]}
          onClose={() => setDetail(null)}
          onEdit={() => {}}
          isAdmin={false}
        />
      )}
    </div>
  );
}
