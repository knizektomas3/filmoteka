// ─── MIX · Screen 4: Bilance (prohloubená) ───────────────────

function MixBilance({ T }) {
  const yearHist = [
    {y:2012,v:23},{y:2013,v:34},{y:2014,v:42},{y:2015,v:48},{y:2016,v:51},
    {y:2017,v:49},{y:2018,v:54},{y:2019,v:62},{y:2020,v:89},{y:2021,v:75},
    {y:2022,v:58},{y:2023,v:63},{y:2024,v:71},{y:2025,v:68},{y:2026,v:32},
  ];
  const maxYr = 89;
  const months = ['Led','Úno','Bře','Dub','Kvě','Čer','Čvc','Srp','Zář','Říj','Lis','Pro'];
  const mY = {
    2024: [5,7,6,8,4,3,4,6,5,9,7,7],
    2025: [6,4,7,5,3,2,3,5,6,8,9,10],
    2026: [8,5,7,12,0,0,0,0,0,0,0,0],
  };

  // Heatmap — 52 týdnů × 7 dnů; tady jen fake data pro rok 2025
  const heat = Array.from({length: 52}, () => Array.from({length: 7}, () => Math.random() < 0.28 ? Math.ceil(Math.random() * 3) : 0));

  const dist = [2,4,8,14,26,38,62,82,54,28];
  const maxDist = 82;

  const decades = [
    {d:'1930s',v:3},{d:'1940s',v:6},{d:'1950s',v:12},{d:'1960s',v:22},{d:'1970s',v:34},
    {d:'1980s',v:48},{d:'1990s',v:62},{d:'2000s',v:74},{d:'2010s',v:142},{d:'2020s',v:98},
  ];
  const maxDec = 142;

  return (
    <div style={{ background: T.bg, minHeight: 900, color: T.ink, fontFamily: MIX_FONT.sans }}>
      <MixHeader active="bilance" T={T} />

      <div style={{ padding: '32px 36px' }}>
        {/* Masthead */}
        <div style={{
          display: 'grid', gridTemplateColumns: '1fr auto',
          alignItems: 'flex-end', gap: 40,
          paddingBottom: 24, marginBottom: 28,
          borderBottom: `1px solid ${T.rule}`,
        }}>
          <div>
            <div style={{ fontFamily: MIX_FONT.mono, fontSize: 11, color: T.muted, letterSpacing: '0.18em', textTransform: 'uppercase', marginBottom: 10 }}>
              Bilance · 2012 → 2026 · 14 let
            </div>
            <h1 style={{ margin: 0, fontFamily: MIX_FONT.display, fontSize: 76, fontWeight: 500, color: T.ink, letterSpacing: '-0.045em', lineHeight: 0.9 }}>
              Statistika<span style={{ color: T.accent, fontWeight: 600 }}>.</span>
            </h1>
          </div>
          <div style={{ display: 'flex', gap: 36 }}>
            <MixKV label="Celkem" value="572" T={T} size={44} />
            <MixKV label="Hodin"  value="1 284" T={T} size={44} />
            <MixKV label="Průměr" value="7.2" T={T} size={44} />
            <MixKV label="Top rok" value="2020" suffix="· 89" T={T} size={44} />
          </div>
        </div>

        {/* Filter rail */}
        <div style={{
          display: 'flex', gap: 8, padding: '8px 0 18px',
          borderBottom: `1px solid ${T.hair}`, marginBottom: 24,
          alignItems: 'center',
          fontFamily: MIX_FONT.mono, fontSize: 11,
        }}>
          <span style={{ color: T.muted, letterSpacing: '0.1em', textTransform: 'uppercase', marginRight: 4 }}>rozsah</span>
          {['vše','14 let','5 let','3 roky','1 rok'].map((f, i) => (
            <div key={f} style={{
              padding: '4px 10px',
              background: i === 1 ? T.ink : 'transparent',
              color: i === 1 ? T.paper : T.inkSoft,
              border: `1px solid ${i === 1 ? T.ink : T.hair}`,
              letterSpacing: '0.04em',
            }}>{f}</div>
          ))}
          <div style={{ width: 1, height: 18, background: T.hair, margin: '0 10px' }} />
          <span style={{ color: T.muted, letterSpacing: '0.1em', textTransform: 'uppercase', marginRight: 4 }}>žánr</span>
          {['vše','drama','thriller','dokument'].map((f, i) => (
            <div key={f} style={{ padding: '4px 10px', color: T.inkSoft, border: `1px solid ${i === 0 ? T.hair : 'transparent'}` }}>{f}</div>
          ))}
          <div style={{ flex: 1 }} />
          <span style={{ color: T.muted }}>⇣ exportovat CSV</span>
        </div>

        {/* Roky — velký bar chart */}
        <div style={{ marginBottom: 40 }}>
          <MixSectionHead title="Roky" meta="Zhlédnuto po letech · 2012–2026" T={T} />
          <div style={{ display: 'flex', alignItems: 'flex-end', gap: 8, height: 220, borderBottom: `1px solid ${T.ink}`, paddingBottom: 4 }}>
            {yearHist.map(x => {
              const top = x.v === maxYr;
              const cur = x.y === 2026;
              return (
                <div key={x.y} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
                  <div style={{ fontFamily: MIX_FONT.mono, fontSize: 10, color: top ? T.accent : cur ? T.ink : T.muted, fontWeight: top ? 600 : 400 }}>{x.v}</div>
                  <div style={{ width: '100%', height: `${x.v / maxYr * 86}%`, background: top ? T.accent : cur ? T.ink : T.inkSoft, opacity: top || cur ? 1 : 0.55 }} />
                </div>
              );
            })}
          </div>
          <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
            {yearHist.map(x => (
              <div key={x.y} style={{
                flex: 1, fontFamily: MIX_FONT.mono, fontSize: 10.5,
                color: x.v === maxYr ? T.accent : x.y === 2026 ? T.ink : T.muted,
                fontWeight: x.v === maxYr || x.y === 2026 ? 600 : 400,
                textAlign: 'center', letterSpacing: '0.02em',
              }}>{x.y}</div>
            ))}
          </div>
          <div style={{ display: 'flex', gap: 40, marginTop: 18, fontFamily: MIX_FONT.mono, fontSize: 11, color: T.inkMuted, letterSpacing: '0.04em' }}>
            <div>→ medián <span style={{ color: T.ink }}>54 / rok</span></div>
            <div>→ růst '20 <span style={{ color: T.accent }}>+43%</span> (covid)</div>
            <div>→ 2026 projekce <span style={{ color: T.ink }}>~96</span> · tempo nad medián</div>
          </div>
        </div>

        {/* Měsíční porovnání — 3 roky overlay */}
        <div style={{ marginBottom: 40 }}>
          <MixSectionHead title="Měsíce, porovnání" meta="2024 vs. 2025 vs. 2026" T={T} />
          <div style={{ position: 'relative', height: 180, borderBottom: `1px solid ${T.hair}`, paddingBottom: 4, display: 'flex', alignItems: 'flex-end', gap: 2 }}>
            {months.map((m, i) => (
              <div key={m} style={{ flex: 1, display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 2, alignItems: 'end', height: '100%' }}>
                <div style={{ background: T.hair, height: `${mY[2024][i] / 12 * 100}%`, minHeight: mY[2024][i] ? 2 : 0 }} />
                <div style={{ background: T.inkMuted, height: `${mY[2025][i] / 12 * 100}%`, minHeight: mY[2025][i] ? 2 : 0 }} />
                <div style={{ background: mY[2026][i] > 0 ? T.accent : 'transparent', height: `${mY[2026][i] / 12 * 100}%`, minHeight: mY[2026][i] ? 2 : 0 }} />
              </div>
            ))}
          </div>
          <div style={{ display: 'flex', gap: 2, marginTop: 6 }}>
            {months.map((m, i) => (
              <div key={m} style={{ flex: 1, fontFamily: MIX_FONT.mono, fontSize: 10, color: i === 3 ? T.accent : T.muted, textAlign: 'center', fontWeight: i === 3 ? 600 : 400 }}>{m}</div>
            ))}
          </div>
          <div style={{ display: 'flex', gap: 16, marginTop: 14, fontFamily: MIX_FONT.mono, fontSize: 11, letterSpacing: '0.04em' }}>
            <span style={{ color: T.muted }}><span style={{ display: 'inline-block', width: 10, height: 10, background: T.hair, marginRight: 6 }} />2024</span>
            <span style={{ color: T.inkMuted }}><span style={{ display: 'inline-block', width: 10, height: 10, background: T.inkMuted, marginRight: 6 }} />2025</span>
            <span style={{ color: T.accent }}><span style={{ display: 'inline-block', width: 10, height: 10, background: T.accent, marginRight: 6 }} />2026</span>
          </div>
        </div>

        {/* 3-col grid: distribuce · dekády · heatmap */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1.5fr', gap: 32, marginBottom: 40, paddingBottom: 40, borderBottom: `1px solid ${T.hair}` }}>
          <div>
            <MixSectionHead title="Hodnocení" meta="Distribuce 1–10" T={T} tight />
            <div style={{ display: 'flex', alignItems: 'flex-end', gap: 3, height: 160, borderBottom: `1px solid ${T.hair}`, paddingBottom: 2 }}>
              {dist.map((v, i) => (
                <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
                  <div style={{ fontFamily: MIX_FONT.mono, fontSize: 9, color: T.muted }}>{v}</div>
                  <div style={{ width: '100%', height: `${v / maxDist * 100}%`, background: i === 7 ? T.accent : (i + 1) >= 8 ? T.ink : T.inkSoft, opacity: (i + 1) >= 8 || i === 7 ? 1 : 0.6 }} />
                </div>
              ))}
            </div>
            <div style={{ display: 'flex', gap: 3, marginTop: 5 }}>
              {dist.map((_, i) => (
                <div key={i} style={{ flex: 1, fontFamily: MIX_FONT.mono, fontSize: 9, color: T.muted, textAlign: 'center' }}>{i + 1}</div>
              ))}
            </div>
            <div style={{ marginTop: 14, fontFamily: MIX_FONT.mono, fontSize: 11, color: T.inkMuted, letterSpacing: '0.04em' }}>
              medián <span style={{ color: T.ink }}>7</span> · modus <span style={{ color: T.accent }}>8</span>
            </div>
          </div>

          <div>
            <MixSectionHead title="Dekády" meta="Období vzniku" T={T} tight />
            {decades.map(x => (
              <div key={x.d} style={{
                display: 'grid', gridTemplateColumns: '50px 1fr 36px',
                gap: 10, alignItems: 'center',
                padding: '5px 0',
                fontFamily: MIX_FONT.mono, fontSize: 11,
              }}>
                <span style={{ color: x.v === maxDec ? T.ink : T.inkSoft }}>{x.d}</span>
                <div style={{ height: 5, background: T.hair }}>
                  <div style={{ height: '100%', width: `${x.v / maxDec * 100}%`, background: x.v === maxDec ? T.accent : T.ink }} />
                </div>
                <span style={{ color: T.inkMuted, textAlign: 'right' }}>{x.v}</span>
              </div>
            ))}
            <div style={{ marginTop: 12, fontFamily: MIX_FONT.mono, fontSize: 11, color: T.inkMuted, letterSpacing: '0.04em' }}>
              → 2010s = <span style={{ color: T.accent }}>25%</span> sbírky
            </div>
          </div>

          <div>
            <MixSectionHead title="Kalendář 2025" meta="365 dní · intenzita" T={T} tight />
            <div style={{ display: 'flex', gap: 3 }}>
              {heat.map((col, i) => (
                <div key={i} style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                  {col.map((v, j) => {
                    let bg = T.hair;
                    if (v === 1) bg = T.inkMuted;
                    if (v === 2) bg = T.ink;
                    if (v >= 3) bg = T.accent;
                    return <div key={j} style={{ width: 10, height: 10, background: bg }} />;
                  })}
                </div>
              ))}
            </div>
            <div style={{ display: 'flex', gap: 6, marginTop: 10, alignItems: 'center', fontFamily: MIX_FONT.mono, fontSize: 10, color: T.muted, letterSpacing: '0.04em' }}>
              méně
              {[T.hair, T.inkMuted, T.ink, T.accent].map((c, i) => (
                <div key={i} style={{ width: 10, height: 10, background: c }} />
              ))}
              více · 3+ filmů
            </div>
          </div>
        </div>

        {/* Top 3 × 2 */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 32, marginBottom: 32 }}>
          {[
            { h: 'Top režiséři', data: [['P.T. Anderson',9],['Agnès Varda',7],['Kieślowski',6],['Wes Anderson',5],['Sciamma',4],['Koreeda',4],['Jarmusch',4]] },
            { h: 'Top žánry',    data: [['Drama',198],['Thriller',86],['Komedie',62],['Dokument',58],['Sci-Fi',49],['Historický',34],['Krimi',28]] },
            { h: 'Top platformy',data: [['MUBI',82],['HBO Max',64],['Netflix',58],['Kino',43],['Prime',31],['Criterion',24],['Disney+',18]] },
          ].map(({h, data}) => (
            <div key={h}>
              <MixSectionHead title={h} meta={`Top ${data.length}`} T={T} tight />
              {data.map(([p, v], i) => (
                <div key={p} style={{
                  display: 'grid', gridTemplateColumns: '20px 1fr 40px',
                  gap: 8, padding: '8px 0',
                  borderBottom: i < data.length - 1 ? `1px solid ${T.hairSoft}` : 'none',
                  alignItems: 'baseline',
                }}>
                  <span style={{ fontFamily: MIX_FONT.mono, fontSize: 10, color: T.muted }}>{String(i + 1).padStart(2, '0')}</span>
                  <span style={{ fontFamily: MIX_FONT.display, fontSize: 15, fontWeight: 500, color: T.ink, letterSpacing: '-0.015em' }}>{p}</span>
                  <span style={{ fontFamily: MIX_FONT.mono, fontSize: 11, color: T.inkMuted, textAlign: 'right' }}>{v}</span>
                </div>
              ))}
            </div>
          ))}
        </div>

        {/* Zajímavosti */}
        <div style={{
          padding: '22px 28px',
          background: T.paper,
          border: `1px solid ${T.hair}`,
          borderLeft: `2px solid ${T.accent}`,
        }}>
          <div style={{ fontFamily: MIX_FONT.mono, fontSize: 10, color: T.muted, letterSpacing: '0.14em', textTransform: 'uppercase', marginBottom: 14 }}>
            Zajímavosti ze sbírky
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 32 }}>
            {[
              ['Nejdelší', '206 min', 'Killers of the Flower Moon'],
              ['Nejstarší', '1931', 'M (Fritz Lang)'],
              ['Nejvíc v kině', '43', 'v tomto roce'],
              ['Longest streak', '11 dní', 'únor 2024'],
            ].map(([k, v, s]) => (
              <div key={k}>
                <div style={{ fontFamily: MIX_FONT.mono, fontSize: 10, color: T.muted, letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 6 }}>{k}</div>
                <div style={{ fontFamily: MIX_FONT.display, fontSize: 28, fontWeight: 500, color: T.ink, letterSpacing: '-0.03em', lineHeight: 1, marginBottom: 4 }}>{v}</div>
                <div style={{ fontFamily: MIX_FONT.mono, fontSize: 10, color: T.inkMuted }}>{s}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

Object.assign(window, { MixBilance });
