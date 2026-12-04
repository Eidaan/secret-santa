/* =========================================================================
   Hand-crafted festive illustrations — vector, premium, on-brand.
   Flat editorial "holiday card" style: cream / pine / garnet / gold foil.
   No stock photos, no AI imagery.
   ========================================================================= */

/* A friendly, elegant Santa bust — waving. */
export function SantaCharacter({ size = 180, wave = true, style }) {
  return (
    <svg width={size} height={size * 1.18} viewBox="0 0 200 236" fill="none" style={style} aria-hidden="true">
      {/* body */}
      <path d="M48 236 C48 182 70 158 100 158 C130 158 152 182 152 236 Z" fill="#b23b43" />
      <path d="M100 158 C86 158 74 164 66 174 L134 174 C126 164 114 158 100 158 Z" fill="#9c3b43" />
      {/* belt */}
      <rect x="60" y="198" width="80" height="16" rx="3" fill="#2a2420" />
      <rect x="90" y="198" width="20" height="16" rx="2" fill="#e9c877" />
      <rect x="95" y="203" width="10" height="6" rx="1" fill="#b98f36" />
      {/* waving arm */}
      <g style={wave ? { transformOrigin: '150px 180px', animation: 'santa-wave 2.6s ease-in-out infinite' } : undefined}>
        <path d="M138 180 C156 168 168 150 168 138" stroke="#b23b43" strokeWidth="18" strokeLinecap="round" />
        <circle cx="168" cy="133" r="12" fill="#fff6ec" />
      </g>
      {/* face */}
      <circle cx="100" cy="104" r="42" fill="#f6d2b8" />
      <circle cx="82" cy="112" r="7" fill="#efb199" opacity="0.7" />
      <circle cx="118" cy="112" r="7" fill="#efb199" opacity="0.7" />
      {/* eyes */}
      <circle cx="88" cy="100" r="3.6" fill="#2a2420" />
      <circle cx="112" cy="100" r="3.6" fill="#2a2420" />
      {/* nose */}
      <circle cx="100" cy="111" r="6" fill="#ef9f82" />
      {/* beard */}
      <path d="M62 104 C62 150 78 170 100 170 C122 170 138 150 138 104 C138 128 120 140 100 124 C80 140 62 128 62 104 Z" fill="#fff6ec" />
      <path d="M86 118 C86 132 92 140 100 140 C108 140 114 132 114 118 C114 118 108 124 100 124 C92 124 86 118 86 118 Z" fill="#fbe9d8" />
      {/* mustache */}
      <path d="M100 116 C92 124 80 122 76 114 C86 120 94 116 100 118 C106 116 114 120 124 114 C120 122 108 124 100 116 Z" fill="#fff6ec" />
      {/* hat */}
      <path d="M58 86 C64 54 82 38 100 38 C118 38 136 54 142 86 C120 74 80 74 58 86 Z" fill="#b23b43" />
      <path d="M100 38 C112 22 138 14 156 20 C150 34 140 44 128 48" fill="#c04651" />
      <circle cx="158" cy="20" r="11" fill="#fff6ec" />
      <path d="M54 82 C80 70 120 70 146 82 L146 96 C120 84 80 84 54 96 Z" fill="#fff6ec" />
    </svg>
  );
}

/* Atmospheric hero: night sky, moon, a gold sleigh arcing past, pine line, snow. */
export function HeroScene({ style }) {
  return (
    <svg viewBox="0 0 560 440" fill="none" style={style} aria-hidden="true" width="100%">
      <defs>
        <radialGradient id="sky" cx="68%" cy="26%" r="80%">
          <stop offset="0%" stopColor="#214a35" />
          <stop offset="60%" stopColor="#163524" />
          <stop offset="100%" stopColor="#0f2418" />
        </radialGradient>
        <linearGradient id="moon" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f6ead2" />
          <stop offset="1" stopColor="#e9c877" />
        </linearGradient>
      </defs>
      <rect x="0" y="0" width="560" height="440" rx="26" fill="url(#sky)" />

      {/* moon + halo */}
      <circle cx="398" cy="128" r="66" fill="#1c4231" />
      <circle cx="398" cy="128" r="54" fill="url(#moon)" />
      <circle cx="378" cy="112" r="10" fill="#e4c47a" opacity="0.5" />
      <circle cx="414" cy="140" r="7" fill="#e4c47a" opacity="0.45" />

      {/* stars */}
      {[[70, 60], [150, 110], [110, 180], [250, 70], [300, 150], [480, 70], [510, 180], [60, 260], [210, 230], [470, 250]].map(
        ([x, y], i) => (
          <Spark key={i} x={x} y={y} r={i % 3 === 0 ? 7 : 4} />
        )
      )}

      {/* flight trail */}
      <path d="M40 300 C150 230 250 250 330 190 C380 152 430 150 470 166" stroke="#e9c877" strokeWidth="2.5" strokeDasharray="2 10" strokeLinecap="round" opacity="0.75" />

      {/* gold sleigh + reindeer silhouette */}
      <g fill="#e9c877" transform="translate(96 232) scale(1.05)">
        {/* reindeer */}
        <path d="M150 6 C156 -2 160 -10 158 -16 C162 -10 164 -4 162 4 L168 2 C166 10 160 14 152 14 L150 26 L144 26 L146 14 C140 14 136 10 134 2 L140 4 C138 -4 140 -10 144 -16 C142 -10 146 -2 150 6 Z" />
        <path d="M120 18 C132 10 142 10 152 16 L150 28 L146 22 L142 30 L138 24 L134 30 L130 24 L124 30 Z" />
        {/* harness */}
        <path d="M60 36 C90 24 110 22 124 24" stroke="#e9c877" strokeWidth="2" fill="none" />
        {/* sleigh */}
        <path d="M2 40 C0 30 8 24 20 24 L66 24 C64 36 58 44 44 46 L10 50 C6 50 3 46 2 40 Z" />
        <path d="M0 52 C18 56 46 56 66 48" stroke="#e9c877" strokeWidth="3" fill="none" strokeLinecap="round" />
        {/* gifts on sleigh */}
        <rect x="22" y="12" width="16" height="14" rx="2" />
        <rect x="40" y="6" width="13" height="20" rx="2" />
        {/* santa blob */}
        <circle cx="14" cy="24" r="8" />
      </g>

      {/* pine treeline */}
      <g fill="#102a1c">
        {[20, 90, 165, 250, 350, 440, 520].map((x, i) => (
          <path key={i} d={`M${x} 440 L${x - 26} 440 C${x - 10} 410 ${x - 14} 392 ${x} 350 C${x + 14} 392 ${x + 10} 410 ${x + 26} 440 Z`} opacity={0.9} />
        ))}
      </g>
      <path d="M0 418 C120 404 300 428 560 410 L560 440 L0 440 Z" fill="#17331f" />
    </svg>
  );
}

/* A premium wrapped gift for the reveal. `open` lifts the lid. */
export function PremiumGift({ size = 230, open = false }) {
  return (
    <svg width={size} height={size} viewBox="0 0 240 240" fill="none" aria-hidden="true"
      style={{ filter: 'drop-shadow(0 26px 40px rgba(0,0,0,.5))' }}>
      <defs>
        <linearGradient id="box" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#b23b43" />
          <stop offset="1" stopColor="#8f2e37" />
        </linearGradient>
        <linearGradient id="lid" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#c0454f" />
          <stop offset="1" stopColor="#a5363f" />
        </linearGradient>
        <linearGradient id="ribbon" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#f0d386" />
          <stop offset="0.5" stopColor="#e9c877" />
          <stop offset="1" stopColor="#cfa24e" />
        </linearGradient>
      </defs>

      {/* body */}
      <rect x="50" y="104" width="140" height="116" rx="10" fill="url(#box)" />
      <path d="M50 104 h140 v10 H50 Z" fill="#000" opacity="0.08" />
      <rect x="104" y="104" width="32" height="116" fill="url(#ribbon)" />
      {/* subtle damask dots */}
      {[66, 86, 156, 176].map((x) =>
        [128, 156, 184].map((y) => <circle key={`${x}-${y}`} cx={x} cy={y} r="2.4" fill="#e9c877" opacity="0.28" />)
      )}

      {/* lid group */}
      <g style={{ transition: 'transform .7s cubic-bezier(.22,1,.36,1)', transform: open ? 'translateY(-78px) rotate(-8deg)' : 'none', transformOrigin: '120px 100px' }}>
        <rect x="40" y="80" width="160" height="34" rx="9" fill="url(#lid)" />
        <rect x="104" y="80" width="32" height="34" fill="url(#ribbon)" />
        {/* bow */}
        <path d="M120 80 C98 50 66 56 78 78 C86 92 108 84 120 80 Z" fill="url(#ribbon)" />
        <path d="M120 80 C142 50 174 56 162 78 C154 92 132 84 120 80 Z" fill="url(#ribbon)" />
        <path d="M120 80 C110 96 104 112 106 128 C116 112 118 96 120 92 C122 96 124 112 134 128 C136 112 130 96 120 80 Z" fill="#dfb463" />
        <circle cx="120" cy="80" r="11" fill="#f0d386" stroke="#c99a44" strokeWidth="2" />
      </g>
    </svg>
  );
}

/* Three little gifts in a row. */
export function GiftTrio({ size = 120 }) {
  return (
    <svg width={size} height={size * 0.6} viewBox="0 0 200 120" fill="none" aria-hidden="true">
      <g>
        <rect x="8" y="58" width="52" height="54" rx="6" fill="#2f5d49" />
        <rect x="28" y="58" width="12" height="54" fill="#e9c877" />
        <path d="M34 58 C22 44 8 50 18 58 M34 58 C46 44 60 50 50 58" stroke="#e9c877" strokeWidth="5" fill="none" />
      </g>
      <g>
        <rect x="74" y="40" width="56" height="72" rx="6" fill="#b23b43" />
        <rect x="96" y="40" width="12" height="72" fill="#f0d386" />
        <path d="M102 40 C88 24 72 32 84 40 M102 40 C116 24 132 32 120 40" stroke="#f0d386" strokeWidth="5" fill="none" />
      </g>
      <g>
        <rect x="144" y="66" width="48" height="46" rx="6" fill="#dc9178" />
        <rect x="162" y="66" width="11" height="46" fill="#2f5d49" />
        <path d="M167 66 C156 54 144 59 152 66 M167 66 C179 54 191 59 183 66" stroke="#2f5d49" strokeWidth="4" fill="none" />
      </g>
    </svg>
  );
}

/* A hanging ornament — use as a decorative number badge (pass children text). */
export function Ornament({ label, color = '#b23b43', size = 54 }) {
  return (
    <span style={{ position: 'relative', display: 'inline-flex', width: size, height: size + 12, alignItems: 'flex-end', justifyContent: 'center' }}>
      <svg width={size} height={size + 12} viewBox="0 0 54 66" style={{ position: 'absolute', top: 0 }} aria-hidden="true">
        <line x1="27" y1="0" x2="27" y2="8" stroke="#c99a44" strokeWidth="2" />
        <rect x="23" y="7" width="8" height="6" rx="1.5" fill="#e9c877" />
        <circle cx="27" cy="38" r="22" fill={color} />
        <path d="M9 32 C18 26 36 26 45 32" stroke="#f0d386" strokeWidth="2" opacity="0.6" fill="none" />
        <ellipse cx="20" cy="30" rx="6" ry="9" fill="#fff" opacity="0.18" />
      </svg>
      <span className="serif" style={{ position: 'relative', color: '#fff6ec', fontSize: size * 0.4, fontWeight: 600, paddingBottom: size * 0.16 }}>
        {label}
      </span>
    </span>
  );
}

/* Twinkling 4-point spark. */
export function Spark({ x = 0, y = 0, r = 5, delay = 0 }) {
  return (
    <g transform={`translate(${x} ${y})`} style={{ transformOrigin: `${x}px ${y}px`, animation: `twinkle 3.2s ${delay}s ease-in-out infinite` }}>
      <path d={`M0 ${-r} C ${r * 0.2} ${-r * 0.2} ${r * 0.2} ${-r * 0.2} ${r} 0 C ${r * 0.2} ${r * 0.2} ${r * 0.2} ${r * 0.2} 0 ${r} C ${-r * 0.2} ${r * 0.2} ${-r * 0.2} ${r * 0.2} ${-r} 0 C ${-r * 0.2} ${-r * 0.2} ${-r * 0.2} ${-r * 0.2} 0 ${-r} Z`} fill="#f3ead9" />
    </g>
  );
}

/* Small holly sprig accent. */
export function Holly({ size = 30, style }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" fill="none" style={style} aria-hidden="true">
      <path d="M20 8 C12 10 8 18 14 24 C8 24 6 30 10 34 C16 32 18 26 18 22 C22 28 28 28 32 24 C26 22 22 16 20 8 Z" fill="#2f5d49" />
      <circle cx="20" cy="26" r="4" fill="#b23b43" />
      <circle cx="26" cy="30" r="3.4" fill="#c0454f" />
      <circle cx="15" cy="31" r="3" fill="#9c3b43" />
    </svg>
  );
}

/* Elegant gold section divider with a center motif. */
export function GoldDivider({ motif = '✦', width = 180 }) {
  return (
    <div className="row" style={{ justifyContent: 'center', gap: 12, width: '100%', color: 'var(--gold)' }} aria-hidden="true">
      <span style={{ height: 1, width, maxWidth: '28%', background: 'linear-gradient(90deg, transparent, #cfa24e)' }} />
      <span style={{ fontSize: '0.85rem', letterSpacing: '0.1em' }}>{motif}</span>
      <span style={{ height: 1, width, maxWidth: '28%', background: 'linear-gradient(270deg, transparent, #cfa24e)' }} />
    </div>
  );
}

/* Line snowflake. */
export function Snowflake({ size = 22, style }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" style={style} aria-hidden="true">
      {[0, 60, 120].map((a) => (
        <g key={a} transform={`rotate(${a} 12 12)`}>
          <line x1="12" y1="2" x2="12" y2="22" />
          <line x1="12" y1="5" x2="9" y2="8" />
          <line x1="12" y1="5" x2="15" y2="8" />
          <line x1="12" y1="19" x2="9" y2="16" />
          <line x1="12" y1="19" x2="15" y2="16" />
        </g>
      ))}
    </svg>
  );
}
