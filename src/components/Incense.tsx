"use client";
import { useId, useState, type CSSProperties } from "react";
import { BURN_MS } from "./TempleContext";

/* The three sticks fan out from one point inside the bowl: tilt (degrees) and height of the tip. */
const STICKS = [
  { tilt: -14, top: 70 },
  { tilt: 0, top: 52 },
  { tilt: 14, top: 70 },
];
const BASE = 176;
/* How much of each stick turns to ash in one burning. */
const BURN_LENGTH = 46;

/* Gold sparks rising around a lit burner: x, y, radius, delay (s). */
const SPARKS = [
  [52, 150, 1.8, 0],
  [74, 124, 1.2, 1.4],
  [122, 138, 1.5, 0.6],
  [148, 156, 1.9, 2.1],
  [92, 110, 1, 2.8],
  [136, 104, 1.1, 3.4],
];

const delay = (s: number) => ({ animationDelay: `${s}s` });

/** Keyed by the burn's end, so each offering restarts it and a visitor who comes back finds the sticks part burnt. */
function Sticks({ endsAt, glow }: { endsAt?: number; glow: string }) {
  const [elapsed] = useState(() =>
    endsAt ? Math.max(0, BURN_MS - (endsAt - Date.now())) / 1000 : 0,
  );
  const lit = endsAt !== undefined;
  const burn = (top: number) =>
    ({
      animationDuration: `${BURN_MS / 1000}s`,
      animationDelay: `${-elapsed}s`,
      "--burnt": (BASE - top - BURN_LENGTH) / (BASE - top),
      "--drop": `${BURN_LENGTH}px`,
    }) as CSSProperties;

  return (
    <>
      {STICKS.map(({ tilt, top }, i) => (
        <g key={tilt} transform={`rotate(${tilt} 100 ${BASE})`}>
          <rect
            x="98.4"
            y={top}
            width="3.2"
            height={BASE - top}
            rx="1.6"
            fill="#d9a55c"
            className={lit ? "inc-stick" : undefined}
            style={lit ? burn(top) : undefined}
          />
          <g className={lit ? "inc-tip" : undefined} style={lit ? burn(top) : undefined}>
            {lit && (
              <>
                {[0, 1].map((n) => (
                  <path
                    key={n}
                    className="inc-smoke"
                    style={delay(i * 0.8 + n * 2.5)}
                    d={`M100 ${top - 4}c-12-11 11-18 0-30s9-16 1-27`}
                  />
                ))}
                <circle cx="100" cy={top} r="11" fill={`url(#${glow})`} className="inc-ember" style={delay(i * 0.4)} />
              </>
            )}
            <circle cx="100" cy={top} r="2.8" fill={lit ? "#ff7a2f" : "#8a6a48"} />
            {lit && <circle cx="100" cy={top} r="1.2" fill="#fff1b8" />}
          </g>
        </g>
      ))}
      {lit && elapsed < 1 && <circle cx="100" cy="92" r="46" className="inc-burst" />}
    </>
  );
}

/** The incense burner, itself the button that offers incense. It glows, smokes and burns down while lit. */
export default function Incense({
  endsAt,
  onOffer,
  label,
  burningLabel,
}: {
  /** When the burning sticks go out; undefined while unlit. */
  endsAt?: number;
  onOffer: () => void;
  label: string;
  burningLabel: string;
}) {
  const id = useId();
  const halo = `${id}-halo`;
  const glow = `${id}-glow`;
  const bronze = `${id}-bronze`;
  const lit = endsAt !== undefined;

  return (
    <button
      type="button"
      onClick={onOffer}
      disabled={lit}
      data-lit={lit || undefined}
      className="inc"
    >
      <svg viewBox="0 0 200 230" aria-hidden className="inc-art">
        <defs>
          <radialGradient id={halo}>
            <stop offset="0" stopColor="#ffc861" stopOpacity=".75" />
            <stop offset=".55" stopColor="#ff8a2b" stopOpacity=".22" />
            <stop offset="1" stopColor="#ff8a2b" stopOpacity="0" />
          </radialGradient>
          <radialGradient id={glow}>
            <stop offset="0" stopColor="#ffd27a" />
            <stop offset="1" stopColor="#ff5a1f" stopOpacity="0" />
          </radialGradient>
          <linearGradient id={bronze} x1="0" x2="1">
            <stop offset="0" stopColor="#7a4f17" />
            <stop offset=".35" stopColor="#f6cf72" />
            <stop offset=".6" stopColor="#c58c2e" />
            <stop offset="1" stopColor="#6b4212" />
          </linearGradient>
        </defs>

        <circle cx="100" cy="112" r="100" fill={`url(#${halo})`} className="inc-halo" />
        <ellipse cx="100" cy="220" rx="74" ry="8" fill="#000" opacity=".3" />

        <Sticks key={endsAt ?? "unlit"} endsAt={endsAt} glow={glow} />

        {/* feet, bowl, rim and the lotus on its belly */}
        <path d="M66 200l-10 18h16l6-14zM134 200l10 18h-16l-6-14zM92 208h16l-3 13H95z" fill={`url(#${bronze})`} />
        <path d="M48 164h104c0 30-22 48-52 48s-52-18-52-48z" fill={`url(#${bronze})`} />
        <path d="M48 168c-16-2-18 22 6 22M152 168c16-2 18 22-6 22" fill="none" stroke={`url(#${bronze})`} strokeWidth="6" strokeLinecap="round" />
        <rect x="40" y="156" width="120" height="12" rx="6" fill={`url(#${bronze})`} />
        <rect x="48" y="158" width="104" height="2" rx="1" fill="#fff1b8" opacity=".7" />
        <g fill="#ffe08a" stroke="#8a5d12" strokeWidth=".8">
          <path d="M100 196c-18 2-30-6-34-17 14-1 26 5 34 17zM100 196c18 2 30-6 34-17-14-1-26 5-34 17z" />
          <path d="M100 196c-14-5-19-14-17-24 10 4 16 13 17 24zM100 196c14-5 19-14 17-24-10 4-16 13-17 24z" />
          <path d="M100 197c-9-9-9-19 0-28 9 9 9 19 0 28z" />
        </g>

        {lit &&
          SPARKS.map(([cx, cy, r, d]) => (
            <circle key={cx} cx={cx} cy={cy} r={r} fill="#ffe08a" className="inc-spark" style={delay(d)} />
          ))}
      </svg>
      <span className="inc-label" aria-live="polite">
        {lit ? burningLabel : label}
      </span>
    </button>
  );
}
