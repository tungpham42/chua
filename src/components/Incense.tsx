/** An incense burner with three sticks, which glow and smoke while lit. */
export default function Incense({ lit }: { lit: boolean }) {
  return (
    <svg viewBox="0 0 120 130" aria-hidden className="mx-auto h-32">
      {[46, 60, 74].map((x, i) => {
        const top = i === 1 ? 46 : 54;
        return (
          <g key={x}>
            <line
              x1={60 + (x - 60) * 0.4}
              y1="92"
              x2={x}
              y2={top}
              stroke="#c9974f"
              strokeWidth="2"
            />
            <circle
              cx={x}
              cy={top}
              r="2.400"
              fill={lit ? "#ff9d5c" : "#8a6a48"}
            />
            {lit && (
              <path
                className="incense-smoke"
                style={{ animationDelay: `${i * 0.9}s` }}
                d={`M${x} ${top - 3} c-9 -9 9 -15 0 -24 s8 -12 1 -19`}
              />
            )}
          </g>
        );
      })}
      <path
        d="M34 92h52c0 18-10 28-26 28S34 110 34 92Z"
        fill="#8a6233"
        stroke="#8a5d12"
      />
      <rect x="30" y="88" width="60" height="7" rx="3.500" fill="#c9974f" />
      <path
        d="M44 118l-5 9M76 118l5 9M60 120v8"
        stroke="#c9974f"
        strokeWidth="4"
        strokeLinecap="round"
      />
    </svg>
  );
}
