// Five-tier pagoda, drawn as SVG. Each tier narrows toward the spire.
const tiers = [
  { y: 330, w: 220 }, { y: 275, w: 184 }, { y: 220, w: 148 }, { y: 165, w: 114 }, { y: 112, w: 82 },
];
export default function Pagoda() {
  return (
    <svg viewBox="0 0 400 420" role="img" aria-label="A five-tiered pagoda glowing at dusk" className="mx-auto w-full max-w-md">
      <defs>
        <radialGradient id="glow"><stop offset="0" stopColor="#e8b866" stopOpacity=".7" /><stop offset="1" stopColor="#e8b866" stopOpacity="0" /></radialGradient>
      </defs>
      <circle cx="200" cy="170" r="170" fill="url(#glow)" className="lantern" />
      <line x1="200" y1="14" x2="200" y2="70" stroke="#cfdcd6" strokeWidth="2" />
      {tiers.map(({ y, w }, i) => (
        <g key={i}>
          <rect x={200 - w / 2 + 14} y={y - 34} width={w - 28} height="34" fill="#1b2238" stroke="#8fb8a8" strokeOpacity=".5" />
          <rect x={200 - 5} y={y - 26} width="10" height="18" rx="5" fill="#e8b866" className="lantern" style={{ animationDelay: `${i * 0.9}s` }} />
          <path d={`M${200 - w / 2 - 18} ${y - 28} Q${200 - w / 4} ${y - 34} 200 ${y - 52} Q${200 + w / 4} ${y - 34} ${200 + w / 2 + 18} ${y - 28} Q${200 + w / 2} ${y - 36} ${200 + w / 2 - 6} ${y - 40} L${200 - w / 2 + 6} ${y - 40} Q${200 - w / 2} ${y - 36} ${200 - w / 2 - 18} ${y - 28}Z`} fill="#2a3556" stroke="#cfdcd6" strokeOpacity=".6" />
        </g>
      ))}
      <rect x="70" y="340" width="260" height="14" fill="#2a3556" />
      <ellipse cx="200" cy="395" rx="190" ry="16" fill="#8fb8a8" opacity=".12" className="mist" />
      <ellipse cx="230" cy="360" rx="150" ry="10" fill="#cfdcd6" opacity=".1" className="mist" />
    </svg>
  );
}
