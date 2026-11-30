// ─── MIX · Screen 5: Seriály ─────────────────────────────────

function MixSerialy({ T }) {
  const shows = [
    { t: 'Severance', y: '2022–', season: 2, ep: 7, totalEp: 10, r: 9, next: 'S02E08', status: 'sleduji', p: 'Apple TV+' },
    { t: 'Slow Horses', y: '2022–', season: 4, ep: 6, totalEp: 6, r: 9, next: '—', status: 'čekám sezónu', p: 'Apple TV+' },
    { t: 'Shōgun', y: '2024', season: 1, ep: 10, totalEp: 10, r: 8, next: '—', status: 'dokončeno', p: 'Disney+' },
    { t: 'Babylon Berlin', y: '2017–', season: 3, ep: 8, totalEp: 12, r: 8, next: 'S03E09', status: 'sleduji', p: 'MUBI' },
    { t: 'The Bear', y: '2022–', season: 3, ep: 10, totalEp: 10, r: 8, next: '—', status: 'dokončeno', p: 'Disney+' },
    { t: 'Blue Eye Samurai', y: '2023', season: 1, ep: 5, totalEp: 8, r: 7, next: 'S01E06', status: 'sleduji', p: 'Netflix' },
  ];
  return (
    <div style={{ background: T.bg, minHeight: 900, color: T.ink, fontFamily: MIX_FONT.sans }}>
      <MixHeader active="serialy" T={T} />
      <div style={{ padding: '32px 36px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', alignItems: 'flex-end', gap: 40, paddingBottom: 22, marginBottom: 24, borderBottom: `1px solid ${T.rule}` }}>
          <div>
            <div style={{ fontFamily: MIX_FONT.mono, fontSize: 11, color: T.muted, letterSpacing: '0.18em', textTransform: 'uppercase', marginBottom: 10 }}>Katalog · Seriály</div>
            <h1 style={{ margin: 0, fontFamily: MIX_FONT.display, fontSize: 64, fontWeight: 500, color: T.ink, letterSpacing: '-0.045em', lineHeight: 0.9 }}>
              Seriály<span style={{ color: T.accent, fontWeight: 600 }}>.</span>
            </h1>
          </div>
          <div style={{ display: 'flex', gap: 32 }}>
            <MixKV label="Celkem" value="48" T={T} size={36} />
            <MixKV label="Aktivně" value="4" T={T} size={36} />
            <MixKV label="Dokončeno" value="32" T={T} size={36} />
            <MixKV label="Epizod '26" value="87" T={T} size={36} />
          </div>
        </div>

        {/* Aktivně sledované — hero panel */}
        <div style={{ marginBottom: 32 }}>
          <MixSectionHead title="Aktivně sleduji" meta="4 seriály · příští týden 3 epizody" T={T} />
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
            {shows.filter(s => s.status === 'sleduji').slice(0, 2).map((s, i) => (
              <div key={i} style={{ background: T.paper, border: `1px solid ${T.hair}`, borderLeft: `2px solid ${T.accent}`, padding: '22px 26px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 10 }}>
                  <span style={{ fontFamily: MIX_FONT.display, fontSize: 28, fontWeight: 500, color: T.ink, letterSpacing: '-0.03em' }}>{s.t}</span>
                  <span style={{ fontFamily: MIX_FONT.display, fontSize: 28, fontWeight: 500, color: T.ink, letterSpacing: '-0.03em' }}>{s.r}</span>
                </div>
                <div style={{ fontFamily: MIX_FONT.mono, fontSize: 11, color: T.muted, marginBottom: 18, letterSpacing: '0.04em' }}>
                  {s.y} · {s.p} · sezóna {s.season}
                </div>
                {/* Progress */}
                <div style={{ marginBottom: 12 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: MIX_FONT.mono, fontSize: 10, color: T.muted, letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 6 }}>
                    <span>Sezóna {s.season}</span>
                    <span>{s.ep} / {s.totalEp} epizod</span>
                  </div>
                  <div style={{ display: 'flex', gap: 2 }}>
                    {[...Array(s.totalEp)].map((_, j) => (
                      <div key={j} style={{ flex: 1, height: 8, background: j < s.ep ? T.ink : T.hair }} />
                    ))}
                  </div>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: 14, borderTop: `1px solid ${T.hairSoft}` }}>
                  <div style={{ fontFamily: MIX_FONT.mono, fontSize: 11, color: T.inkMuted }}>
                    Další: <span style={{ color: T.accent }}>{s.next}</span>
                  </div>
                  <div style={{ padding: '6px 12px', background: T.ink, color: T.paper, fontFamily: MIX_FONT.mono, fontSize: 10, letterSpacing: '0.1em', textTransform: 'uppercase' }}>+ epizoda</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Všechny — seznam */}
        <div>
          <MixSectionHead title="Vše" meta="48 seriálů · řadit: aktivita ↓" T={T} />
          <div style={{ background: T.paper }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1.6fr 110px 1fr 140px 120px 50px', gap: 14, padding: '11px 18px', borderBottom: `1px solid ${T.hair}`, fontFamily: MIX_FONT.mono, fontSize: 10, color: T.muted, letterSpacing: '0.14em', textTransform: 'uppercase' }}>
              <div>název</div><div>sezóna</div><div>progres</div><div>status</div><div>platforma</div><div style={{ textAlign: 'right' }}>★</div>
            </div>
            {shows.map((s, i) => (
              <div key={i} style={{ display: 'grid', gridTemplateColumns: '1.6fr 110px 1fr 140px 120px 50px', gap: 14, padding: '13px 18px', borderBottom: i < shows.length - 1 ? `1px solid ${T.hairSoft}` : 'none', alignItems: 'center' }}>
                <div>
                  <div style={{ fontFamily: MIX_FONT.display, fontSize: 17, fontWeight: 500, color: T.ink, letterSpacing: '-0.02em' }}>{s.t}</div>
                  <div style={{ fontFamily: MIX_FONT.mono, fontSize: 10, color: T.muted, marginTop: 2 }}>{s.y}</div>
                </div>
                <div style={{ fontFamily: MIX_FONT.mono, fontSize: 11, color: T.inkMuted }}>S{String(s.season).padStart(2,'0')}</div>
                <div>
                  <div style={{ display: 'flex', gap: 2, marginBottom: 3 }}>
                    {[...Array(s.totalEp)].map((_, j) => (
                      <div key={j} style={{ flex: 1, height: 4, background: j < s.ep ? (s.status === 'sleduji' ? T.accent : T.ink) : T.hair }} />
                    ))}
                  </div>
                  <div style={{ fontFamily: MIX_FONT.mono, fontSize: 10, color: T.muted }}>{s.ep}/{s.totalEp}</div>
                </div>
                <div style={{ fontFamily: MIX_FONT.mono, fontSize: 11, color: s.status === 'sleduji' ? T.accent : T.inkMuted, letterSpacing: '0.04em' }}>
                  {s.status === 'sleduji' && '●'} {s.status}
                </div>
                <div style={{ fontFamily: MIX_FONT.mono, fontSize: 11, color: T.inkMuted }}>{s.p}</div>
                <div style={{ fontFamily: MIX_FONT.display, fontSize: 20, fontWeight: 500, color: T.ink, textAlign: 'right', letterSpacing: '-0.03em' }}>{s.r}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

Object.assign(window, { MixSerialy });
