// ─── MIX · Screen 2: Filmy (katalog) ─────────────────────────

function MixFilmyList({ T }) {
  const rows = [
    { d:'2026-04-15', t:'Perfect Days',            y:2023, dir:'Wim Wenders',     g:['Drama'],           p:'MUBI',    r:9, len:123 },
    { d:'2026-04-12', t:'Anatomie pádu',           y:2023, dir:'Justine Triet',   g:['Drama','Krimi'],   p:'Kino',    r:8, len:151 },
    { d:'2026-04-09', t:'The Zone of Interest',    cz:'Zóna zájmu', y:2023, dir:'Jonathan Glazer', g:['Historický'], p:'HBO Max', r:7, len:105 },
    { d:'2026-04-06', t:'Trois couleurs: Bleu',    cz:'Tři barvy: Modrá', y:1993, dir:'Kieślowski', g:['Drama'], p:'Criterion', r:9, len:98, flags:['RW'] },
    { d:'2026-04-03', t:'Past Lives',              y:2023, dir:'Celine Song',     g:['Drama'],           p:'Prime',   r:8, len:105, flags:['REC'] },
    { d:'2026-03-29', t:'Vesničko má středisková', y:1985, dir:'Jiří Menzel',     g:['Komedie'],         p:'ČT',      r:9, len:98, flags:['CZ','RW'] },
    { d:'2026-03-26', t:'Aftersun',                y:2022, dir:'Charlotte Wells', g:['Drama'],           p:'MUBI',    r:8, len:102 },
    { d:'2026-03-22', t:'Drive My Car',            y:2021, dir:'R. Hamaguchi',    g:['Drama'],           p:'MUBI',    r:9, len:179 },
    { d:'2026-03-18', t:'The Banshees of Inisherin', y:2022, dir:'McDonagh',      g:['Drama','Komedie'], p:'Disney+', r:8, len:114 },
    { d:'2026-03-14', t:'Triangle of Sadness',     y:2022, dir:'Ruben Östlund',   g:['Satira'],          p:'HBO Max', r:7, len:147 },
    { d:'2026-03-10', t:'Petite Maman',            y:2021, dir:'C. Sciamma',      g:['Drama'],           p:'MUBI',    r:8, len:72 },
    { d:'2026-03-06', t:'Spoutaný',                y:1978, dir:'Véra Chytilová',  g:['Drama'],           p:'ČT',      r:8, len:88, flags:['CZ'] },
  ];
  const activeFilter = 'rok 2022+';
  return (
    <div style={{ background: T.bg, minHeight: 900, color: T.ink, fontFamily: MIX_FONT.sans }}>
      <MixHeader active="filmy" T={T} />
      <div style={{ padding: '32px 36px' }}>
        {/* Masthead */}
        <div style={{
          display: 'grid', gridTemplateColumns: '1fr auto',
          alignItems: 'flex-end', gap: 40,
          paddingBottom: 22, marginBottom: 22,
          borderBottom: `1px solid ${T.rule}`,
        }}>
          <div>
            <div style={{ fontFamily: MIX_FONT.mono, fontSize: 11, color: T.muted, letterSpacing: '0.18em', textTransform: 'uppercase', marginBottom: 10 }}>
              Katalog · Filmy
            </div>
            <h1 style={{ margin: 0, fontFamily: MIX_FONT.display, fontSize: 64, fontWeight: 500, color: T.ink, letterSpacing: '-0.045em', lineHeight: 0.9 }}>
              Filmy<span style={{ color: T.accent, fontWeight: 600 }}>.</span>
            </h1>
          </div>
          <div style={{ display: 'flex', gap: 32 }}>
            <MixKV label="Celkem" value="287" T={T} size={36} />
            <MixKV label="Hodnoceno" value="198" T={T} size={36} />
            <MixKV label="Průměr" value="7.2" T={T} size={36} />
            <MixKV label="Ø délka" value="112" suffix="min" T={T} size={36} />
          </div>
        </div>

        {/* Filter rail */}
        <div style={{
          display: 'flex', gap: 8, padding: '10px 0',
          borderBottom: `1px solid ${T.hair}`, alignItems: 'center',
          fontFamily: MIX_FONT.mono, fontSize: 11,
        }}>
          <div style={{
            display: 'flex', alignItems: 'center', gap: 8,
            padding: '5px 10px',
            background: T.paper, border: `1px solid ${T.hair}`,
            color: T.muted, minWidth: 220,
          }}>
            <span>⌕</span><span>hledat název, režiséra, herce…</span>
          </div>
          <div style={{ width: 1, height: 20, background: T.hair, margin: '0 6px' }} />
          {['žánr ▾','platforma ▾','rok ▾','hodnocení ▾'].map(f => (
            <div key={f} style={{
              padding: '5px 10px',
              color: T.inkSoft,
              letterSpacing: '0.05em',
            }}>{f}</div>
          ))}
          <div style={{
            padding: '5px 10px',
            background: T.ink, color: T.paper,
            letterSpacing: '0.05em',
          }}>{activeFilter}  ✕</div>
          <div style={{ flex: 1 }} />
          <div style={{ color: T.muted, letterSpacing: '0.05em' }}>287 výsledků · řadit: datum ↓</div>
        </div>

        {/* Table */}
        <div style={{ background: T.paper }}>
          {/* col header */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: '92px minmax(0,1fr) 170px 120px 60px 80px 54px',
            gap: 14, padding: '11px 18px',
            borderBottom: `1px solid ${T.hair}`,
            fontFamily: MIX_FONT.mono, fontSize: 10, color: T.muted,
            letterSpacing: '0.14em', textTransform: 'uppercase',
          }}>
            <div>datum</div><div>název</div><div>žánr</div><div>platforma</div><div style={{ textAlign:'right' }}>min</div><div>hodn.</div><div style={{ textAlign:'right' }}>★</div>
          </div>
          {rows.map((r, i) => (
            <div key={i} style={{
              display: 'grid',
              gridTemplateColumns: '92px minmax(0,1fr) 170px 120px 60px 80px 54px',
              gap: 14, padding: '13px 18px',
              borderBottom: i < rows.length - 1 ? `1px solid ${T.hairSoft}` : 'none',
              alignItems: 'center',
            }}>
              <div style={{ fontFamily: MIX_FONT.mono, fontSize: 11, color: T.muted }}>{r.d.slice(5).replace('-', '.')}. <span style={{ opacity: 0.6 }}>{r.d.slice(2,4)}</span></div>
              <div>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: 10, flexWrap: 'wrap' }}>
                  <span style={{ fontFamily: MIX_FONT.display, fontSize: 18, fontWeight: 500, color: T.ink, letterSpacing: '-0.02em' }}>{r.t}</span>
                  <span style={{ fontFamily: MIX_FONT.mono, fontSize: 10, color: T.muted }}>{r.y}</span>
                  {r.flags?.includes('CZ')  && <MixFlag color={T.accent} T={T}>cz</MixFlag>}
                  {r.flags?.includes('RW')  && <MixFlag color={T.muted}  T={T}>↺ rw</MixFlag>}
                  {r.flags?.includes('REC') && <MixFlag color={T.ink}    T={T}>★ rec</MixFlag>}
                </div>
                <div style={{ fontFamily: MIX_FONT.mono, fontSize: 10, color: T.muted, marginTop: 2, letterSpacing: '0.02em' }}>
                  {r.dir}{r.cz && <> · cz: {r.cz}</>}
                </div>
              </div>
              <div style={{ fontFamily: MIX_FONT.sans, fontSize: 12.5, color: T.inkSoft }}>{r.g.join(', ')}</div>
              <div style={{ fontFamily: MIX_FONT.mono, fontSize: 11, color: T.inkMuted }}>{r.p}</div>
              <div style={{ fontFamily: MIX_FONT.mono, fontSize: 11, color: T.muted, textAlign: 'right' }}>{r.len}</div>
              <MixRating value={r.r} T={T} />
              <div style={{
                fontFamily: MIX_FONT.display,
                fontSize: 22, fontWeight: 500,
                color: r.r >= 8 ? T.ink : r.r >= 6 ? T.inkMuted : T.muted,
                textAlign: 'right',
                letterSpacing: '-0.03em',
              }}>{r.r}</div>
            </div>
          ))}
        </div>

        {/* Pager */}
        <div style={{
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
          padding: '16px 2px 0',
          fontFamily: MIX_FONT.mono, fontSize: 11, color: T.muted, letterSpacing: '0.05em',
        }}>
          <div>Zobrazeno 1–12 z 287</div>
          <div style={{ display: 'flex', gap: 4 }}>
            {['←','01','02','03','04','…','24','→'].map((p, i) => (
              <div key={i} style={{
                padding: '4px 9px',
                background: p === '01' ? T.ink : 'transparent',
                color: p === '01' ? T.paper : T.inkSoft,
                border: `1px solid ${p === '01' ? T.ink : T.hair}`,
              }}>{p}</div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

Object.assign(window, { MixFilmyList });
