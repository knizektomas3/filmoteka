// ─── MIX · Chrome: header, nav, search ────────────────────────

function MixNav({ active = 'dashboard', T }) {
  const items = [
    ['dashboard', 'Přehled'],
    ['filmy',     'Filmy'],
    ['serialy',   'Seriály'],
    ['detail',    ''],      // placeholder — hidden
    ['bilance',   'Bilance'],
    ['watchlist', 'Watchlist'],
    ['lide',      'Lidé'],
  ].filter(([,l]) => l);
  return (
    <div style={{ display: 'flex', gap: 2 }}>
      {items.map(([id, label]) => {
        const on = id === active;
        return (
          <div key={id} style={{
            padding: '7px 12px',
            fontFamily: MIX_FONT.sans, fontSize: 13,
            fontWeight: on ? 600 : 500,
            color: on ? T.ink : T.inkMuted,
            background: on ? T.tintMd : 'transparent',
            letterSpacing: '-0.005em',
            cursor: 'pointer',
          }}>{label}</div>
        );
      })}
    </div>
  );
}

function MixHeader({ active, T, onToggleMode }) {
  return (
    <div style={{
      borderBottom: `1px solid ${T.hair}`,
      background: T.paper,
      padding: '14px 28px',
      display: 'grid',
      gridTemplateColumns: '1fr auto 1fr',
      alignItems: 'center', gap: 24,
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
        <MixWordmark T={T} size={17} />
        <div style={{
          fontFamily: MIX_FONT.mono, fontSize: 10, color: T.muted,
          letterSpacing: '0.14em', textTransform: 'uppercase',
          paddingLeft: 14, borderLeft: `1px solid ${T.hair}`,
        }}>v. 2026.04 · 572 záznamů</div>
      </div>
      <MixNav active={active} T={T} />
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, justifyContent: 'flex-end' }}>
        <div style={{
          padding: '6px 10px',
          background: T.bg,
          border: `1px solid ${T.hair}`,
          fontFamily: MIX_FONT.mono, fontSize: 11,
          color: T.muted, width: 180,
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        }}>
          <span>⌕  Hledat ve sbírce</span>
          <span style={{ fontSize: 10 }}>⌘K</span>
        </div>
        <div style={{
          width: 26, height: 26,
          background: T.ink, color: T.paper,
          fontFamily: MIX_FONT.mono, fontSize: 11, fontWeight: 600,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          borderRadius: '50%',
        }}>P</div>
      </div>
    </div>
  );
}

// Tiny helper — monospace date in EU format
function fmtDate(iso) {
  const [y, m, d] = iso.split('-');
  return `${d}.${m}`;
}

Object.assign(window, { MixNav, MixHeader, fmtDate });
