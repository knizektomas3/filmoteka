// ─── MIX A+C · Design tokens ─────────────────────────────────
// Základ A (papírový editorial) + disciplína C (mono metadata, ostré oddělovače)
// Display: Fraunces s tight osou (supluje GT Alpina / Söhne Breit)
// Akcent: signální rudá #c43a2a
// Light + Dark režim přes token set.

const MIX_LIGHT = {
  // podklad — béžový papír (varianta 0)
  bg:       '#f5f1e8',
  paper:    '#fbf8f0',      // o odstín světlejší karta
  paperAlt: '#efeadd',      // jemný pruh / zebra
  // inkoust
  ink:      '#141311',      // skoro černá, teple tónovaná
  inkSoft:  '#3a3632',
  inkMuted: '#6b645a',      // metadata
  muted:    '#8f877a',      // timestamps, dim
  // linky
  hair:     '#e2dccc',      // light line
  hairSoft: '#ece6d6',      // zebra divider
  rule:     '#141311',      // akcentovaná horizontální rule
  // akcent — signální rudá (z C)
  accent:     '#c43a2a',
  accentSoft: '#f1dcd6',
  accentInk:  '#8a2a1e',    // hover / press
  // skla
  tintHi:   'rgba(20,19,17,0.04)',
  tintMd:   'rgba(20,19,17,0.07)',
  // speciální
  selection: '#e8d9b8',
  mode: 'light',
};

const MIX_DARK = {
  bg:       '#0f0e0c',
  paper:    '#16150f',      // 'asphalt paper' - tmavě sépiový
  paperAlt: '#1a1813',
  ink:      '#f1ece0',      // warm off-white
  inkSoft:  '#cfc9b8',
  inkMuted: '#8a8370',
  muted:    '#5f594c',
  hair:     '#2a271f',
  hairSoft: '#1f1d17',
  rule:     '#f1ece0',
  accent:     '#e85a44',     // v dark lehce zesvětlíme pro čitelnost
  accentSoft: '#3a1a14',
  accentInk:  '#f08a72',
  tintHi:   'rgba(241,236,224,0.05)',
  tintMd:   'rgba(241,236,224,0.08)',
  selection: '#3a331f',
  mode: 'dark',
};

// Typo
const MIX_FONT = {
  // Fraunces s tight osou (Opsz 144, standard weight) = nejbližší subst. GT Alpina
  display: '"Fraunces", "GT Alpina", "Söhne Breit", "Times New Roman", serif',
  // Sans pro UI — Inter jako workhorse
  sans:    '"Inter", "Söhne", -apple-system, BlinkMacSystemFont, system-ui, sans-serif',
  // Mono pro čísla, metadata, datum — to je to "C" v mixu
  mono:    '"JetBrains Mono", "Geist Mono", "IBM Plex Mono", ui-monospace, monospace',
};

// Helper — vrátí aktuální tokens dle módu
function mixTokens(mode = 'light') {
  return mode === 'dark' ? MIX_DARK : MIX_LIGHT;
}

// ─── Wordmark ─────────────────────────────────────────────
// Lockup: mark (plný kruh) · "Filmotéka" v display serifu · rudá tečka.
// Mark = malé černé kolečko (šoba / reel spot). Tečka je akcent.
function MixWordmark({ size = 18, T }) {
  return (
    <div style={{ display: 'flex', alignItems: 'baseline', gap: 9 }}>
      <div style={{
        width: size * 0.55, height: size * 0.55,
        background: T.ink, borderRadius: '50%',
        alignSelf: 'center',
        position: 'relative', top: 1,
      }} />
      <div style={{
        fontFamily: MIX_FONT.display,
        fontSize: size,
        fontWeight: 500,
        color: T.ink,
        letterSpacing: '-0.025em',
        lineHeight: 1,
      }}>
        Filmotéka<span style={{ color: T.accent, fontWeight: 600 }}>.</span>
      </div>
    </div>
  );
}

// KeyValue — sdílená KPI typografie (mono key, display number)
function MixKV({ label, value, delta, suffix, T, size = 30 }) {
  return (
    <div>
      <div style={{
        fontFamily: MIX_FONT.mono,
        fontSize: 10, color: T.muted,
        letterSpacing: '0.12em', textTransform: 'uppercase',
        marginBottom: 8,
      }}>{label}</div>
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 6 }}>
        <div style={{
          fontFamily: MIX_FONT.display,
          fontSize: size,
          fontWeight: 500,
          color: T.ink,
          letterSpacing: '-0.035em',
          lineHeight: 0.95,
        }}>{value}</div>
        {suffix && (
          <div style={{ fontFamily: MIX_FONT.mono, fontSize: 11, color: T.muted }}>{suffix}</div>
        )}
        {delta && (
          <div style={{ fontFamily: MIX_FONT.mono, fontSize: 11, color: T.accent, marginLeft: 4 }}>{delta}</div>
        )}
      </div>
    </div>
  );
}

// Section heading — serif title + mono meta, ink underline
function MixSectionHead({ title, meta, T, tight = false }) {
  return (
    <div style={{
      display: 'flex', justifyContent: 'space-between', alignItems: 'baseline',
      paddingBottom: tight ? 6 : 10,
      borderBottom: `1px solid ${T.rule}`,
      marginBottom: tight ? 12 : 16,
    }}>
      <div style={{
        fontFamily: MIX_FONT.display,
        fontSize: tight ? 18 : 22,
        fontWeight: 500,
        color: T.ink,
        letterSpacing: '-0.025em',
        lineHeight: 1,
      }}>{title}</div>
      {meta && (
        <div style={{
          fontFamily: MIX_FONT.mono,
          fontSize: 10, color: T.muted,
          letterSpacing: '0.1em', textTransform: 'uppercase',
        }}>{meta}</div>
      )}
    </div>
  );
}

// Rating bars (mono-ish 10-tick)
function MixRating({ value, T }) {
  return (
    <div style={{ display: 'flex', gap: 2, alignItems: 'flex-end', height: 12 }}>
      {[...Array(10)].map((_, j) => (
        <div key={j} style={{
          width: 2,
          height: j < value ? 12 : 3,
          background: j < value ? T.ink : T.hair,
        }} />
      ))}
    </div>
  );
}

// Flag — tiny mono caps tag (CZ, ↺ RW, ★ REC)
function MixFlag({ children, color, T }) {
  return (
    <span style={{
      fontFamily: MIX_FONT.mono,
      fontSize: 9,
      color: color || T.accent,
      letterSpacing: '0.14em',
      textTransform: 'uppercase',
      fontWeight: 500,
    }}>{children}</span>
  );
}

Object.assign(window, {
  MIX_LIGHT, MIX_DARK, MIX_FONT,
  mixTokens, MixWordmark, MixKV, MixSectionHead, MixRating, MixFlag,
});
