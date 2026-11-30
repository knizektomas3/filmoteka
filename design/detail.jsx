// ─── MIX · Screen 3: Detail filmu ────────────────────────────

function MixFilmDetail({ T }) {
  const film = {
    t: 'Perfect Days',
    orig: 'Perfect Days',
    y: 2023,
    dir: 'Wim Wenders',
    cast: ['Kōji Yakusho', 'Tokio Emoto', 'Arisa Nakano', 'Aoi Yamada', 'Yumi Asō', 'Min Tanaka'],
    len: 123,
    countries: ['Japonsko', 'Německo'],
    langs: ['Japonština'],
    genres: ['Drama'],
    p: 'MUBI',
    seenOn: '15. 04. 2026',
    r: 9,
    logline: 'Hirayama je starší muž, který uklízí veřejné toalety v Tokiu. Ve své pravidelnosti a tichu nachází něco jako štěstí — ranní nebe, starou kazetu, listí na hladině.',
    note: 'Podruhé. Zase ta Lou Reed scéna v autě. Wenders se tu konečně dostal zpátky k tomu, co uměl v 70. letech — pomalá pozornost k věcem, které se nehýbou. Nejlepší film o rutině, jaký jsem viděl. Potřeba si koupit Patti Smith na kazetě.',
    tags: ['rutina', 'Tokyo', 'silence', 'Wenders', 'na podzim znova'],
  };

  const history = [
    { d: '2026-04-15', r: 9, note: 'Podruhé. Lepší než poprvé.', platform: 'MUBI' },
    { d: '2024-02-08', r: 8, note: 'První zhlédnutí, kino Aero.', platform: 'Kino Aero' },
  ];

  const related = [
    { t: 'Paterson',       y: 2016, dir: 'Jarmusch',    r: 9, why: 'rutina jako téma' },
    { t: 'Drive My Car',   y: 2021, dir: 'Hamaguchi',   r: 9, why: 'japonské tempo' },
    { t: 'Columbus',       y: 2017, dir: 'Kogonada',    r: 8, why: 'architektura + ticho' },
    { t: 'Still Walking',  y: 2008, dir: 'Koreeda',     r: 9, why: 'rodinná pozornost' },
  ];

  return (
    <div style={{ background: T.bg, minHeight: 900, color: T.ink, fontFamily: MIX_FONT.sans }}>
      <MixHeader active="filmy" T={T} />

      {/* Breadcrumb */}
      <div style={{
        padding: '14px 36px 0',
        fontFamily: MIX_FONT.mono, fontSize: 11, color: T.muted,
        letterSpacing: '0.06em',
      }}>
        <span style={{ color: T.inkMuted }}>Filmy</span>  /  <span style={{ color: T.inkMuted }}>2023</span>  /  <span style={{ color: T.ink }}>Perfect Days</span>
      </div>

      <div style={{ padding: '22px 36px 36px' }}>
        {/* Masthead — velký titul + metadata vpravo */}
        <div style={{
          display: 'grid', gridTemplateColumns: '1.4fr 1fr',
          gap: 60, alignItems: 'flex-end',
          paddingBottom: 24, marginBottom: 28,
          borderBottom: `1px solid ${T.rule}`,
        }}>
          <div>
            <div style={{
              fontFamily: MIX_FONT.mono, fontSize: 11, color: T.muted,
              letterSpacing: '0.18em', textTransform: 'uppercase',
              marginBottom: 12,
            }}>
              Záznam · {film.seenOn} · MUBI
            </div>
            <h1 style={{
              margin: 0,
              fontFamily: MIX_FONT.display,
              fontSize: 92, fontWeight: 500,
              color: T.ink,
              letterSpacing: '-0.045em',
              lineHeight: 0.88,
            }}>
              {film.t}<span style={{ color: T.accent, fontWeight: 600 }}>.</span>
            </h1>
            <div style={{
              marginTop: 14,
              display: 'flex', alignItems: 'baseline', gap: 14, flexWrap: 'wrap',
              fontFamily: MIX_FONT.mono, fontSize: 12, color: T.inkMuted, letterSpacing: '0.04em',
            }}>
              <span>{film.y}</span>
              <span style={{ color: T.hair }}>·</span>
              <span>{film.dir}</span>
              <span style={{ color: T.hair }}>·</span>
              <span>{film.len} min</span>
              <span style={{ color: T.hair }}>·</span>
              <span>{film.countries.join(' / ')}</span>
              <span style={{ color: T.hair }}>·</span>
              <span>{film.genres.join(', ')}</span>
            </div>
          </div>

          {/* Rating blok */}
          <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'flex-end', gap: 32 }}>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontFamily: MIX_FONT.mono, fontSize: 10, color: T.muted, letterSpacing: '0.12em', textTransform: 'uppercase', marginBottom: 8 }}>
                Tvé hodnocení · 2×
              </div>
              <div style={{
                fontFamily: MIX_FONT.display,
                fontSize: 140, fontWeight: 500,
                color: T.ink, letterSpacing: '-0.06em', lineHeight: 0.85,
              }}>{film.r}<span style={{ color: T.accent, fontSize: 72 }}>.</span></div>
              <div style={{ marginTop: 8, display: 'flex', justifyContent: 'flex-end' }}>
                <div style={{ display: 'flex', gap: 3, alignItems: 'flex-end', height: 16 }}>
                  {[...Array(10)].map((_, j) => (
                    <div key={j} style={{
                      width: 3,
                      height: j < film.r ? 16 : 4,
                      background: j < film.r ? T.ink : T.hair,
                    }} />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 3-col layout */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.6fr 1fr', gap: 40 }}>
          {/* LEFT — metadata rail */}
          <div>
            <div style={{ marginBottom: 28 }}>
              <div style={{ fontFamily: MIX_FONT.mono, fontSize: 10, color: T.muted, letterSpacing: '0.12em', textTransform: 'uppercase', marginBottom: 10, paddingBottom: 6, borderBottom: `1px solid ${T.hair}` }}>Informace</div>
              {[
                ['režie',       film.dir],
                ['původní n.',  film.orig],
                ['délka',       `${film.len} min`],
                ['rok',         film.y],
                ['země',        film.countries.join(', ')],
                ['jazyk',       film.langs.join(', ')],
                ['žánr',        film.genres.join(', ')],
                ['platforma',   film.p],
              ].map(([k, v], i) => (
                <div key={i} style={{
                  display: 'grid', gridTemplateColumns: '90px 1fr',
                  padding: '6px 0',
                  borderBottom: `1px solid ${T.hairSoft}`,
                  fontFamily: MIX_FONT.mono, fontSize: 11,
                  alignItems: 'baseline', gap: 8,
                }}>
                  <span style={{ color: T.muted, letterSpacing: '0.06em' }}>{k}</span>
                  <span style={{ color: T.ink }}>{v}</span>
                </div>
              ))}
            </div>

            <div style={{ marginBottom: 28 }}>
              <div style={{ fontFamily: MIX_FONT.mono, fontSize: 10, color: T.muted, letterSpacing: '0.12em', textTransform: 'uppercase', marginBottom: 10, paddingBottom: 6, borderBottom: `1px solid ${T.hair}` }}>Obsazení</div>
              {film.cast.map((c, i) => (
                <div key={c} style={{
                  padding: '7px 0',
                  borderBottom: i < film.cast.length - 1 ? `1px solid ${T.hairSoft}` : 'none',
                  display: 'flex', justifyContent: 'space-between', alignItems: 'baseline',
                }}>
                  <span style={{ fontFamily: MIX_FONT.display, fontSize: 14, fontWeight: 500, color: T.ink, letterSpacing: '-0.01em' }}>{c}</span>
                  <span style={{ fontFamily: MIX_FONT.mono, fontSize: 10, color: T.muted }}>→</span>
                </div>
              ))}
            </div>

            {/* Akce */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
              <div style={{ padding: '10px 12px', background: T.ink, color: T.paper, fontFamily: MIX_FONT.mono, fontSize: 11, letterSpacing: '0.08em', textAlign: 'center', textTransform: 'uppercase' }}>+ Nový zápis</div>
              <div style={{ padding: '10px 12px', background: 'transparent', border: `1px solid ${T.ink}`, color: T.ink, fontFamily: MIX_FONT.mono, fontSize: 11, letterSpacing: '0.08em', textAlign: 'center', textTransform: 'uppercase' }}>Upravit</div>
            </div>
          </div>

          {/* MIDDLE — logline, poznámky, tagy */}
          <div>
            <MixSectionHead title="Logline" T={T} tight />
            <p style={{
              margin: '0 0 32px',
              fontFamily: MIX_FONT.display,
              fontSize: 24, fontWeight: 400,
              fontStyle: 'italic',
              color: T.inkSoft,
              lineHeight: 1.35, letterSpacing: '-0.01em',
              textWrap: 'pretty', maxWidth: 620,
            }}>{film.logline}</p>

            <MixSectionHead title="Poznámka" meta="15.04.2026" T={T} tight />
            <p style={{
              margin: '0 0 12px',
              fontFamily: MIX_FONT.sans,
              fontSize: 15.5, color: T.ink,
              lineHeight: 1.6, maxWidth: 620,
              textWrap: 'pretty',
            }}>{film.note}</p>

            {/* Tags */}
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', margin: '20px 0 32px' }}>
              {film.tags.map(tag => (
                <span key={tag} style={{
                  padding: '4px 9px',
                  background: T.tintHi,
                  border: `1px solid ${T.hair}`,
                  fontFamily: MIX_FONT.mono, fontSize: 11,
                  color: T.inkMuted, letterSpacing: '0.02em',
                }}>#{tag}</span>
              ))}
            </div>

            {/* Historie zhlédnutí */}
            <MixSectionHead title="Historie" meta={`${history.length}× zhlédnuto`} T={T} tight />
            {history.map((h, i) => (
              <div key={i} style={{
                display: 'grid', gridTemplateColumns: '110px 1fr 90px 40px',
                gap: 14, padding: '13px 0',
                borderBottom: i < history.length - 1 ? `1px solid ${T.hairSoft}` : 'none',
                alignItems: 'baseline',
              }}>
                <div style={{ fontFamily: MIX_FONT.mono, fontSize: 11, color: T.inkMuted, letterSpacing: '0.03em' }}>
                  {h.d.slice(8,10)}.{h.d.slice(5,7)}.{h.d.slice(0,4)}
                </div>
                <div style={{ fontSize: 14, color: T.inkSoft, lineHeight: 1.4 }}>{h.note}</div>
                <div style={{ fontFamily: MIX_FONT.mono, fontSize: 11, color: T.muted }}>{h.platform}</div>
                <div style={{ fontFamily: MIX_FONT.display, fontSize: 20, fontWeight: 500, color: T.ink, letterSpacing: '-0.03em', textAlign: 'right' }}>{h.r}</div>
              </div>
            ))}
          </div>

          {/* RIGHT — související */}
          <div>
            <MixSectionHead title="Související" meta="Z tvé sbírky" T={T} tight />
            {related.map((x, i) => (
              <div key={i} style={{
                padding: '14px 0',
                borderBottom: i < related.length - 1 ? `1px solid ${T.hairSoft}` : 'none',
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 4 }}>
                  <span style={{ fontFamily: MIX_FONT.display, fontSize: 16, fontWeight: 500, color: T.ink, letterSpacing: '-0.02em' }}>{x.t}</span>
                  <span style={{ fontFamily: MIX_FONT.display, fontSize: 16, fontWeight: 500, color: T.ink, letterSpacing: '-0.03em' }}>{x.r}</span>
                </div>
                <div style={{ fontFamily: MIX_FONT.mono, fontSize: 10, color: T.muted, marginBottom: 4 }}>
                  {x.dir} · {x.y}
                </div>
                <div style={{ fontFamily: MIX_FONT.sans, fontSize: 12, color: T.inkMuted, fontStyle: 'italic' }}>{x.why}</div>
              </div>
            ))}

            <div style={{ marginTop: 28 }}>
              <MixSectionHead title="Ze stejného režiséra" meta="Wenders · 4 ve sbírce" T={T} tight />
              {[
                { t: 'Paris, Texas',              y: 1984, r: 10 },
                { t: 'Wings of Desire',           y: 1987, r: 9 },
                { t: 'The American Friend',       y: 1977, r: 7 },
                { t: 'Alice in den Städten',      y: 1974, r: 8 },
              ].map((x, i) => (
                <div key={x.t} style={{
                  display: 'grid', gridTemplateColumns: '1fr 36px 30px',
                  padding: '8px 0',
                  borderBottom: i < 3 ? `1px solid ${T.hairSoft}` : 'none',
                  alignItems: 'baseline', gap: 8,
                }}>
                  <span style={{ fontFamily: MIX_FONT.display, fontSize: 14, fontWeight: 500, color: T.ink, letterSpacing: '-0.01em' }}>{x.t}</span>
                  <span style={{ fontFamily: MIX_FONT.mono, fontSize: 10, color: T.muted, textAlign: 'right' }}>{x.y}</span>
                  <span style={{ fontFamily: MIX_FONT.display, fontSize: 15, fontWeight: 500, color: T.ink, textAlign: 'right' }}>{x.r}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

Object.assign(window, { MixFilmDetail });
