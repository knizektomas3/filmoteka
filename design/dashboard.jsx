// ─── MIX · Screen 1: Dashboard ───────────────────────────────

function MixDashboard({ T }) {
  const recent = [
    { d: '2026-04-15', t: 'Perfect Days',        y: 2023, dir: 'Wim Wenders',   g: 'Drama',       p: 'MUBI',     r: 9, len: 123 },
    { d: '2026-04-12', t: 'Anatomie pádu',       y: 2023, dir: 'Justine Triet', g: 'Drama, Krimi',p: 'Kino',     r: 8, len: 151 },
    { d: '2026-04-09', t: 'Zone of Interest',    y: 2023, dir: 'Jonathan Glazer', g: 'Historický',p: 'HBO Max',  r: 7, len: 105 },
    { d: '2026-04-06', t: 'Tři barvy: Modrá',    y: 1993, dir: 'Kieślowski',    g: 'Drama',       p: 'Criterion',r: 9, len: 98, flag: 'RW' },
    { d: '2026-04-03', t: 'Past Lives',          y: 2023, dir: 'Celine Song',   g: 'Drama',       p: 'Prime',    r: 8, len: 105, flag: 'REC' },
  ];

  const months = ['Kv','Čv','Čc','Sr','Zá','Ří','Li','Pr','Le','Ún','Bř','Du'];
  const monthVals = [3,5,4,6,8,5,7,9,6,8,10,12];
  const maxM = 12;

  return (
    <div style={{ background: T.bg, minHeight: 900, color: T.ink, fontFamily: MIX_FONT.sans }}>
      <MixHeader active="dashboard" T={T} />

      <div style={{ padding: '32px 36px' }}>
        {/* Masthead — serif hero, mono meta, KPI rail vpravo */}
        <div style={{
          display: 'grid', gridTemplateColumns: '1fr auto',
          alignItems: 'flex-end', gap: 40,
          paddingBottom: 24, marginBottom: 28,
          borderBottom: `1px solid ${T.rule}`,
        }}>
          <div>
            <div style={{
              fontFamily: MIX_FONT.mono, fontSize: 11, color: T.muted,
              letterSpacing: '0.18em', textTransform: 'uppercase',
              marginBottom: 10,
            }}>
              Vol. 07 · No. 16 · Pátek 17. dubna 2026
            </div>
            <h1 style={{
              margin: 0,
              fontFamily: MIX_FONT.display,
              fontSize: 76,
              fontWeight: 500,
              color: T.ink,
              letterSpacing: '-0.045em',
              lineHeight: 0.9,
            }}>
              Dobré ráno, <em style={{ fontStyle: 'italic', fontWeight: 400 }}>Pavle</em><span style={{ color: T.accent, fontWeight: 600 }}>.</span>
            </h1>
            <div style={{ maxWidth: 560, marginTop: 14, fontSize: 15, color: T.inkSoft, lineHeight: 1.5 }}>
              V dubnu máš <strong style={{ color: T.ink }}>12 filmů</strong> a průměr <strong style={{ color: T.ink }}>7.8</strong>.
              Nejsilnější týden tohoto roku — pokračuj.
            </div>
          </div>
          <div style={{ display: 'flex', gap: 36 }}>
            <MixKV label="Duben" value="12" suffix="/ měs" delta="+3" T={T} size={44} />
            <MixKV label="Rok 2026" value="67" suffix="/ 100" T={T} size={44} />
            <MixKV label="Průměr" value="7.4" T={T} size={44} />
          </div>
        </div>

        {/* Main 2-col */}
        <div style={{ display: 'grid', gridTemplateColumns: '1.55fr 1fr', gap: 40 }}>
          {/* LEFT */}
          <div>
            {/* Nedávno zhlédnuté */}
            <div style={{ marginBottom: 36 }}>
              <MixSectionHead title="Nedávno zhlédnuté" meta="Týden 16 · 5 záznamů" T={T} />
              {recent.map((r, i) => (
                <div key={i} style={{
                  display: 'grid',
                  gridTemplateColumns: '52px 1fr 110px 50px 40px',
                  gap: 16,
                  padding: '14px 0',
                  borderBottom: `1px solid ${T.hairSoft}`,
                  alignItems: 'baseline',
                }}>
                  <div style={{ fontFamily: MIX_FONT.mono, fontSize: 11, color: T.muted, letterSpacing: '0.02em' }}>
                    {fmtDate(r.d)}
                  </div>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'baseline', gap: 9, flexWrap: 'wrap' }}>
                      <span style={{
                        fontFamily: MIX_FONT.display,
                        fontSize: 18, fontWeight: 500,
                        color: T.ink, letterSpacing: '-0.02em',
                      }}>{r.t}</span>
                      <span style={{ fontFamily: MIX_FONT.mono, fontSize: 10, color: T.muted }}>{r.y}</span>
                      {r.flag === 'RW'  && <MixFlag color={T.muted} T={T}>↺ rw</MixFlag>}
                      {r.flag === 'REC' && <MixFlag color={T.accent} T={T}>★ rec</MixFlag>}
                    </div>
                    <div style={{ fontFamily: MIX_FONT.mono, fontSize: 10.5, color: T.muted, marginTop: 3, letterSpacing: '0.02em' }}>
                      {r.dir} · {r.g} · {r.len} min
                    </div>
                  </div>
                  <div style={{ fontFamily: MIX_FONT.mono, fontSize: 11, color: T.inkMuted }}>{r.p}</div>
                  <MixRating value={r.r} T={T} />
                  <div style={{
                    fontFamily: MIX_FONT.display,
                    fontSize: 22, fontWeight: 500,
                    color: r.r >= 8 ? T.ink : T.inkMuted,
                    textAlign: 'right',
                    letterSpacing: '-0.03em',
                  }}>{r.r}</div>
                </div>
              ))}
              <div style={{
                padding: '12px 0 0',
                fontFamily: MIX_FONT.mono, fontSize: 11, color: T.inkMuted,
                letterSpacing: '0.06em',
              }}>→ Zobrazit všech 287 &nbsp;·&nbsp; <span style={{ color: T.muted }}>/filmy</span></div>
            </div>

            {/* Doporučeno */}
            <div>
              <MixSectionHead title="Doporučení na tento týden" meta="Podle žánrů · 4 tipy" T={T} />
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
                {[
                  { t: 'Drive My Car', y: 2021, dir: 'Ryusuke Hamaguchi', why: 'Máš rád Perfect Days · podobný tempo', len: 179, p: 'MUBI' },
                  { t: 'Petite Maman', y: 2021, dir: 'Céline Sciamma', why: '4. film od Sciammy ve sbírce', len: 72, p: 'HBO Max' },
                  { t: 'Close', y: 2022, dir: 'Lukas Dhont', why: 'Nová vlna belgického dramatu', len: 105, p: 'MUBI' },
                  { t: 'Paterson', y: 2016, dir: 'Jim Jarmusch', why: 'Máš 3 Jarmuschovky · chybí tahle', len: 118, p: 'Prime' },
                ].map((x, i) => (
                  <div key={i} style={{
                    padding: '14px 16px',
                    background: T.paper,
                    border: `1px solid ${T.hair}`,
                    borderLeft: i === 0 ? `2px solid ${T.accent}` : `1px solid ${T.hair}`,
                  }}>
                    <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', marginBottom: 6 }}>
                      <span style={{ fontFamily: MIX_FONT.display, fontSize: 18, fontWeight: 500, color: T.ink, letterSpacing: '-0.02em' }}>{x.t}</span>
                      <span style={{ fontFamily: MIX_FONT.mono, fontSize: 10, color: T.muted }}>{x.y}</span>
                    </div>
                    <div style={{ fontFamily: MIX_FONT.mono, fontSize: 10.5, color: T.inkMuted, marginBottom: 10 }}>{x.dir}</div>
                    <div style={{ fontSize: 12.5, color: T.inkSoft, lineHeight: 1.45, marginBottom: 12 }}>{x.why}</div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: MIX_FONT.mono, fontSize: 10, color: T.muted, paddingTop: 8, borderTop: `1px solid ${T.hairSoft}` }}>
                      <span>{x.p}</span>
                      <span>{x.len} min</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* RIGHT */}
          <div>
            {/* Aktivita — 12 měsíců */}
            <div style={{ marginBottom: 32 }}>
              <MixSectionHead title="Aktivita" meta="12 měsíců" T={T} tight />
              <div style={{ display: 'flex', alignItems: 'flex-end', gap: 6, height: 110, borderBottom: `1px solid ${T.hair}`, paddingBottom: 4 }}>
                {monthVals.map((v, i) => {
                  const last = i === monthVals.length - 1;
                  return (
                    <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 5 }}>
                      <div style={{ fontFamily: MIX_FONT.mono, fontSize: 10, color: last ? T.accent : T.muted, fontWeight: last ? 600 : 400 }}>{v}</div>
                      <div style={{ width: '100%', height: `${v / maxM * 88}%`, background: last ? T.accent : T.ink, minHeight: 3 }} />
                    </div>
                  );
                })}
              </div>
              <div style={{ display: 'flex', gap: 6, marginTop: 6 }}>
                {months.map((m, i) => (
                  <div key={m} style={{ flex: 1, fontFamily: MIX_FONT.mono, fontSize: 9.5, color: i === 11 ? T.accent : T.muted, textAlign: 'center', letterSpacing: '0.04em' }}>{m}</div>
                ))}
              </div>
            </div>

            {/* Žánry 2026 */}
            <div style={{ marginBottom: 32 }}>
              <MixSectionHead title="Žánry 2026" meta="Top 5" T={T} tight />
              {[
                { g: 'Drama',    v: 28, pct: 42 },
                { g: 'Thriller', v: 12, pct: 18 },
                { g: 'Dokument', v: 9,  pct: 13 },
                { g: 'Komedie',  v: 7,  pct: 10 },
                { g: 'Sci-Fi',   v: 6,  pct: 9  },
              ].map((x, i) => (
                <div key={x.g} style={{
                  display: 'grid', gridTemplateColumns: '86px 1fr 36px 38px',
                  gap: 10, padding: '8px 0',
                  alignItems: 'center',
                  borderBottom: i < 4 ? `1px solid ${T.hairSoft}` : 'none',
                }}>
                  <span style={{ fontFamily: MIX_FONT.display, fontSize: 14, fontWeight: 500, color: T.ink, letterSpacing: '-0.01em' }}>{x.g}</span>
                  <div style={{ height: 4, background: T.hair, position: 'relative' }}>
                    <div style={{ height: '100%', width: `${x.pct}%`, background: i === 0 ? T.accent : T.ink }} />
                  </div>
                  <span style={{ fontFamily: MIX_FONT.mono, fontSize: 11, color: T.ink, textAlign: 'right' }}>{x.v}</span>
                  <span style={{ fontFamily: MIX_FONT.mono, fontSize: 10, color: T.muted, textAlign: 'right' }}>{x.pct}%</span>
                </div>
              ))}
            </div>

            {/* Watchlist quick */}
            <div>
              <MixSectionHead title="Watchlist" meta="Vybráno · 4 z 32" T={T} tight />
              {[
                { t: 'Killers of the Flower Moon', y: 2023, dir: 'Scorsese', len: 206, reason: 'na zítřek' },
                { t: 'Showing Up',                 y: 2022, dir: 'Reichardt', len: 108, reason: '' },
                { t: 'EO',                         y: 2022, dir: 'Skolimowski', len: 86, reason: 'chybí Criterion' },
                { t: 'Poor Things',                y: 2023, dir: 'Lanthimos', len: 141, reason: '' },
              ].map((x, i) => (
                <div key={i} style={{
                  display: 'grid', gridTemplateColumns: '1fr auto',
                  padding: '10px 0',
                  borderBottom: i < 3 ? `1px solid ${T.hairSoft}` : 'none',
                  alignItems: 'baseline', gap: 12,
                }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
                      <span style={{ fontFamily: MIX_FONT.display, fontSize: 14, fontWeight: 500, color: T.ink, letterSpacing: '-0.01em' }}>{x.t}</span>
                      <span style={{ fontFamily: MIX_FONT.mono, fontSize: 10, color: T.muted }}>{x.y}</span>
                    </div>
                    <div style={{ fontFamily: MIX_FONT.mono, fontSize: 10, color: T.muted, marginTop: 2 }}>
                      {x.dir} · {x.len} min{x.reason && <> · <span style={{ color: T.accent }}>{x.reason}</span></>}
                    </div>
                  </div>
                  <div style={{
                    fontFamily: MIX_FONT.mono, fontSize: 10, color: T.inkMuted,
                    letterSpacing: '0.08em', textTransform: 'uppercase',
                  }}>+ log</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

Object.assign(window, { MixDashboard });
