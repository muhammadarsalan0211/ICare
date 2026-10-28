// Illustrative placeholders (no real product photography is bundled). Replace with real images via the admin.
export default function ProductArt({ category, className = "" }) {
  const id = `g${category}`.replace(/[^a-z0-9]/gi, "");
  const defs = (
    <defs>
      <linearGradient id={`${id}p`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#2a4f8f" /><stop offset="1" stopColor="#0a1830" /></linearGradient>
      <linearGradient id={`${id}a`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#ffd27a" /><stop offset="1" stopColor="#f5a712" /></linearGradient>
      <linearGradient id={`${id}s`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#d9dce1" /><stop offset="1" stopColor="#9a9da3" /></linearGradient>
      <linearGradient id={`${id}gl`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#fff" stopOpacity=".35" /><stop offset=".5" stopColor="#fff" stopOpacity="0" /></linearGradient>
      <radialGradient id={`${id}bg`} cx=".5" cy=".4" r=".8"><stop offset="0" stopColor="#ffffff" /><stop offset="1" stopColor="#e6ebf4" /></radialGradient>
      <filter id={`${id}sh`} x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="8" stdDeviation="8" floodColor="#0a1830" floodOpacity=".28" /></filter>
    </defs>
  );
  const P = `url(#${id}p)`, A = `url(#${id}a)`, S = `url(#${id}s)`, GL = `url(#${id}gl)`;
  const art = {
    "solar-panels": (<g filter={`url(#${id}sh)`}><path d="M52 160 L96 62 H258 L244 160Z" fill={P} /><g stroke="#8fb1e6" strokeOpacity=".55" strokeWidth="1.4">{[1, 2, 3, 4, 5].map((i) => <line key={i} x1={52 + i * 32 - i * 1.6} y1="160" x2={96 + i * 27} y2="62" />)}{[1, 2].map((i) => <line key={i} x1={52 + i * 14.7} y1={160 - i * 32.6} x2={244 + i * 4.7 - i * 0} y2={160 - i * 32.6} />)}</g><path d="M52 160 L96 62 H258 L244 160Z" fill={GL} /><rect x="120" y="160" width="6" height="26" fill={S} /><rect x="104" y="184" width="38" height="6" rx="3" fill={S} /><circle cx="258" cy="44" r="17" fill={A} /></g>),
    inverters: (<g filter={`url(#${id}sh)`}><rect x="92" y="38" width="116" height="152" rx="14" fill={P} /><rect x="92" y="38" width="116" height="152" rx="14" fill={GL} /><rect x="110" y="58" width="80" height="40" rx="7" fill="#0a1830" stroke="#4f78bd" /><path d="M118 82h14l6-12 10 20 8-12h14" fill="none" stroke="#ffd27a" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" /><circle cx="128" cy="130" r="7" fill={A} /><circle cx="152" cy="130" r="7" fill={S} /><circle cx="176" cy="130" r="7" fill={S} /><rect x="112" y="156" width="76" height="8" rx="4" fill={S} /></g>),
    batteries: (<g filter={`url(#${id}sh)`}><rect x="60" y="62" width="180" height="116" rx="14" fill={P} /><rect x="60" y="62" width="180" height="116" rx="14" fill={GL} /><rect x="96" y="48" width="34" height="16" rx="4" fill={S} /><rect x="170" y="48" width="34" height="16" rx="4" fill={S} /><path d="M158 82l-26 38h20l-8 32 34-46h-20z" fill={A} /></g>),
    "solar-packages": (<g filter={`url(#${id}sh)`}><path d="M40 150 L80 70 H178 L164 150Z" fill={P} /><path d="M40 150 L80 70 H178 L164 150Z" fill={GL} /><rect x="190" y="80" width="68" height="74" rx="10" fill={S} /><rect x="204" y="94" width="40" height="22" rx="4" fill="#0a1830" /><circle cx="214" cy="136" r="5" fill={A} /><circle cx="236" cy="136" r="5" fill="#fff" fillOpacity=".7" /><circle cx="150" cy="44" r="15" fill={A} /></g>),
    mounting: (<g filter={`url(#${id}sh)`} strokeLinecap="round"><path d="M46 170h208" stroke={S} strokeWidth="9" /><path d="M72 170V96M150 170V96M228 170V96" stroke={P} strokeWidth="9" /><path d="M54 96h192" stroke={A} strokeWidth="9" /><path d="M72 128l78-32M150 128l78-32" stroke={S} strokeWidth="5" /></g>),
    accessories: (<g filter={`url(#${id}sh)`} fill="none" strokeLinecap="round"><path d="M46 150c62-96 142 34 208-58" stroke={P} strokeWidth="10" /><path d="M46 176c62-96 142 34 208-58" stroke={S} strokeWidth="10" /><circle cx="254" cy="92" r="10" fill={A} /></g>),
  }[category] || <rect x="90" y="60" width="120" height="120" rx="14" fill={P} />;
  return (
    <svg viewBox="0 0 300 220" preserveAspectRatio="xMidYMid slice" className={className} role="img" aria-label={`${category} illustration`}>
      {defs}<rect width="300" height="220" fill={`url(#${id}bg)`} />{art}
    </svg>
  );
}
