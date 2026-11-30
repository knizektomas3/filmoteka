// ─── MIX · Mobile: Dashboard + Detail filmu ──────────────────

function MixMobileHeader({ T, label = 'Přehled' }) {
  return (
    <div style={{
      background: T.paper, borderBottom: `1px solid ${T.hair}`,
      padding: '14px 18px',
      display: 'flex', justifyContent: 'space-between', alignItems: 'center',
    }}>
      <MixWordmark T={T} size={15} />
      <div style={{
        width: 24, height: 24, background: T.ink, color: T.paper,
        fontFamily: MIX_FONT.mono, fontSize: 10, fontWeight: 600,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        borderRadius: '50%',
      }}>P</div>
    </div>
  );
}

function MixMobileTabs({ T, active = 0 }) {
  return (
    <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, background: T.paper, borderTop: `1px solid ${T.hair}`, display: 'flex', justifyContent: 'space-around', padding: '10px 0 18px' }}>
      {['Přehled','Filmy','Bilance','Hledat'].map((t, i) => (
        <div key={t} style={{ textAlign: 'center', fontFamily: MIX_FONT.mono, fontSize: 9, color: i === active ? T.ink : T.muted, letterSpacing: '0.1em', textTransform: 'uppercase', fontWeight: i === active ? 600 : 500 }}>
          <div style={{ fontSize: 14, marginBottom: 2, color: i === active ? T.accent : T.muted }}>{['◐','▤','◼','⌕'][i]}</div>
          {t}
        </div>
      ))}
    </div>
  );
}

function MixMobileDashboard({ T }) {
  const rows = [
    { d: '15.04', t: 'Perfect Days',       y: 2023, r: 9, g: 'Drama', p: 'MUBI' },
    { d: '12.04', t: 'Anatomie pádu',      y: 2023, r: 8, g: 'Drama, Krimi', p: 'Kino' },
    { d: '09.04', t: 'Zone of Interest',   y: 2023, r: 7, g: 'Historický', p: 'HBO Max' },
    { d: '06.04', t: 'Tři barvy: Modrá',   y: 1993, r: 9, g: 'Drama', p: 'Criterion', flag: 'RW' },
    { d: '03.04', t: 'Past Lives',         y: 2023, r: 8, g: 'Drama', p: 'Prime' },
  ];
  return (
    <div style={{ background: T.bg, height: '100%', color: T.ink, fontFamily: MIX_FONT.sans, position: 'relative', paddingBottom: 70 }}>
      <MixMobileHeader T={T} />
      {/* Hero masthead */}
      <div style={{ padding: '22px 18px 18px', borderBottom: `1px solid ${T.rule}` }}>
        <div style={{ fontFamily: MIX_FONT.mono, fontSize: 10, color: T.muted, letterSpacing: '0.14em', textTransform: 'uppercase', marginBottom: 6 }}>Pátek · 17.04.2026</div>
        <div style={{ fontFamily: MIX_FONT.display, fontSize: 34, fontWeight: 500, color: T.ink, letterSpacing: '-0.035em', lineHeight: 0.95 }}>
          Dobré <em style={{ fontStyle: 'italic', fontWeight: 400 }}>ráno</em><span style={{ color: T.accent, fontWeight: 600 }}>.</span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginTop: 16 }}>
          <div>
            <div style={{ fontFamily: MIX_FONT.mono, fontSize: 10, color: T.muted, letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 4 }}>duben</div>
            <div style={{ fontFamily: MIX_FONT.display, fontSize: 54, fontWeight: 500, color: T.ink, letterSpacing: '-0.04em', lineHeight: 0.9 }}>12<span style={{ color: T.accent }}>.</span></div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontFamily: MIX_FONT.mono, fontSize: 10, color: T.muted }}>⌀ 7.8 / 10</div>
            <div style={{ fontFamily: MIX_FONT.mono, fontSize: 10, color: T.accent, marginTop: 2 }}>+3 vs. bře</div>
          </div>
        </div>
      </div>

      {/* Mini activity */}
      <div style={{ padding: '16px 18px 12px' }}>
        <div style={{ fontFamily: MIX_FONT.mono, fontSize: 10, color: T.muted, letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 8 }}>Aktivita · 12 měsíců</div>
        <div style={{ display: 'flex', alignItems: 'flex-end', gap: 3, height: 36 }}>
          {[3,5,4,6,8,5,7,9,6,8,10,12].map((v, i) => (
            <div key={i} style={{ flex: 1, height: `${v / 12 * 100}%`, background: i === 11 ? T.accent : T.ink, minHeight: 2 }} />
          ))}
        </div>
      </div>

      <div style={{ padding: '10px 18px 4px', display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', borderBottom: `1px solid ${T.rule}` }}>
        <div style={{ fontFamily: MIX_FONT.display, fontSize: 18, fontWeight: 500, color: T.ink, letterSpacing: '-0.02em', paddingBottom: 8 }}>Nedávno zhlédnuté</div>
        <div style={{ fontFamily: MIX_FONT.mono, fontSize: 10, color: T.muted }}>týden 16</div>
      </div>

      {/* Feed */}
      <div style={{ padding: '0 18px' }}>
        {rows.map((r, i) => (
          <div key={i} style={{ display: 'grid', gridTemplateColumns: '38px 1fr 30px', gap: 10, padding: '12px 0', borderBottom: i < rows.length - 1 ? `1px solid ${T.hairSoft}` : 'none', alignItems: 'baseline' }}>
            <div style={{ fontFamily: MIX_FONT.mono, fontSize: 10, color: T.muted }}>{r.d}</div>
            <div>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 7, flexWrap: 'wrap' }}>
                <span style={{ fontFamily: MIX_FONT.display, fontSize: 15, fontWeight: 500, color: T.ink, letterSpacing: '-0.015em' }}>{r.t}</span>
                <span style={{ fontFamily: MIX_FONT.mono, fontSize: 9, color: T.muted }}>{r.y}</span>
                {r.flag && <MixFlag color={T.muted} T={T}>↺</MixFlag>}
              </div>
              <div style={{ fontFamily: MIX_FONT.mono, fontSize: 9.5, color: T.muted, marginTop: 2 }}>{r.g} · {r.p}</div>
            </div>
            <div style={{ fontFamily: MIX_FONT.display, fontSize: 18, fontWeight: 500, color: r.r >= 8 ? T.ink : T.inkMuted, textAlign: 'right', letterSpacing: '-0.03em' }}>{r.r}</div>
          </div>
        ))}
      </div>

      <MixMobileTabs T={T} active={0} />
    </div>
  );
}

function MixMobileDetail({ T }) {
  return (
    <div style={{ background: T.bg, height: '100%', color: T.ink, fontFamily: MIX_FONT.sans, position: 'relative', paddingBottom: 70, overflow: 'hidden' }}>
      {/* Header s back arrow */}
      <div style={{ background: T.paper, borderBottom: `1px solid ${T.hair}`, padding: '12px 18px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ fontFamily: MIX_FONT.mono, fontSize: 12, color: T.inkMuted }}>← Filmy</div>
        <div style={{ fontFamily: MIX_FONT.mono, fontSize: 10, color: T.muted, letterSpacing: '0.1em', textTransform: 'uppercase' }}>záznam</div>
        <div style={{ fontFamily: MIX_FONT.mono, fontSize: 14, color: T.inkMuted }}>⋯</div>
      </div>

      {/* Title block */}
      <div style={{ padding: '20px 18px 16px', borderBottom: `1px solid ${T.rule}` }}>
        <div style={{ fontFamily: MIX_FONT.mono, fontSize: 10, color: T.muted, letterSpacing: '0.14em', textTransform: 'uppercase', marginBottom: 10 }}>15.04.2026 · MUBI · 2×</div>
        <h1 style={{ margin: 0, fontFamily: MIX_FONT.display, fontSize: 40, fontWeight: 500, color: T.ink, letterSpacing: '-0.04em', lineHeight: 0.9 }}>
          Perfect Days<span style={{ color: T.accent, fontWeight: 600 }}>.</span>
        </h1>
        <div style={{ marginTop: 10, fontFamily: MIX_FONT.mono, fontSize: 11, color: T.inkMuted, letterSpacing: '0.03em' }}>
          2023 · Wim Wenders · 123 min
        </div>
        <div style={{ marginTop: 14, display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', gap: 2, alignItems: 'flex-end', height: 14 }}>
            {[...Array(10)].map((_, j) => (
              <div key={j} style={{ width: 3, height: j < 9 ? 14 : 3, background: j < 9 ? T.ink : T.hair }} />
            ))}
          </div>
          <div style={{ fontFamily: MIX_FONT.display, fontSize: 48, fontWeight: 500, color: T.ink, letterSpacing: '-0.05em', lineHeight: 0.85 }}>9<span style={{ color: T.accent, fontSize: 28 }}>.</span></div>
        </div>
      </div>

      {/* Meta rail */}
      <div style={{ padding: '12px 18px', borderBottom: `1px solid ${T.hairSoft}` }}>
        {[['režie','Wim Wenders'],['země','Japonsko, Německo'],['žánr','Drama'],['jazyk','Japonština']].map(([k,v]) => (
          <div key={k} style={{ display: 'grid', gridTemplateColumns: '80px 1fr', gap: 10, padding: '4px 0', fontFamily: MIX_FONT.mono, fontSize: 10.5 }}>
            <span style={{ color: T.muted, letterSpacing: '0.06em' }}>{k}</span>
            <span style={{ color: T.ink }}>{v}</span>
          </div>
        ))}
      </div>

      {/* Poznámka */}
      <div style={{ padding: '14px 18px 18px' }}>
        <div style={{ fontFamily: MIX_FONT.mono, fontSize: 10, color: T.muted, letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 8, paddingBottom: 4, borderBottom: `1px solid ${T.rule}` }}>Poznámka</div>
        <p style={{ margin: 0, fontSize: 13, lineHeight: 1.5, color: T.ink, textWrap: 'pretty' }}>
          Podruhé. Zase ta Lou Reed scéna v autě. Wenders se tu konečně dostal zpátky k tomu, co uměl v 70. letech — pomalá pozornost k věcem, které se nehýbou.
        </p>
        <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap', marginTop: 12 }}>
          {['rutina','Tokyo','silence','Wenders'].map(t => (
            <span key={t} style={{ padding: '3px 7px', background: T.tintHi, border: `1px solid ${T.hair}`, fontFamily: MIX_FONT.mono, fontSize: 10, color: T.inkMuted }}>#{t}</span>
          ))}
        </div>
      </div>

      <MixMobileTabs T={T} active={1} />
    </div>
  );
}

Object.assign(window, { MixMobileDashboard, MixMobileDetail });
