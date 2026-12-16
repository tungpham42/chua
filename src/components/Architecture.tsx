import { useId } from "react";

/**
 * A Vietnamese temple roof seen from the front: a short ridge, slopes that curve
 * outwards, and eave tips that turn up like a bird's wings. Drawn around (cx, y),
 * where y is the ridge line, w the width of the eaves and h the height.
 */
export function CurvedRoof({
  cx,
  y,
  w,
  h,
  tile = "#9a5f3a",
}: {
  cx: number;
  y: number;
  w: number;
  h: number;
  tile?: string;
}) {
  const id = useId();
  const W = w / 2;
  const d = [
    `M${-0.34 * W} 0 L${0.34 * W} 0`,
    `C${0.6 * W} ${0.2 * h} ${0.9 * W} ${0.36 * h} ${1.04 * W} ${0.56 * h}`,
    `C${0.97 * W} ${0.9 * h} ${0.84 * W} ${h} ${0.64 * W} ${h}`,
    `L${-0.64 * W} ${h}`,
    `C${-0.84 * W} ${h} ${-0.97 * W} ${0.9 * h} ${-1.04 * W} ${0.56 * h}`,
    `C${-0.9 * W} ${0.36 * h} ${-0.6 * W} ${0.2 * h} ${-0.34 * W} 0Z`,
  ].join(" ");
  const lines = Array.from({ length: 33 }, (_, i) => -W + (i * w) / 32);
  return (
    <g transform={`translate(${cx} ${y})`}>
      <defs>
        <clipPath id={id}>
          <path d={d} />
        </clipPath>
      </defs>
      <path d={d} fill={tile} />
      <g
        clipPath={`url(#${id})`}
        stroke="#6b3d22"
        strokeOpacity=".55"
        strokeWidth="1.6"
      >
        {lines.map((x) => (
          <line key={x} x1={x * 0.42} y1="0" x2={x} y2={h} />
        ))}
        {[0.28, 0.5, 0.72].map((f) => (
          <path
            key={f}
            d={`M${-W} ${f * h} Q0 ${f * h + 8} ${W} ${f * h}`}
            fill="none"
            strokeOpacity=".3"
          />
        ))}
        <rect
          x={-W}
          y="0"
          width={w}
          height={h * 0.5}
          fill="#fff"
          fillOpacity=".08"
          stroke="none"
        />
      </g>
      <path
        d={d}
        fill="none"
        stroke="#4a2a16"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      {/* ridge cap, and the curled finials at its ends */}
      <rect
        x={-0.4 * W}
        y={-0.07 * h}
        width={0.8 * W}
        height={0.08 * h}
        rx="5"
        fill="#f3e4b8"
        stroke="#8a5d12"
        strokeWidth="1.5"
      />
      {[-1, 1].map((s) => (
        <path
          key={s}
          d={`M${s * 0.4 * W} ${-0.02 * h} q${s * 0.07 * W} ${-0.1 * h} ${s * 0.01 * W} ${-0.22 * h} q${-s * 0.05 * W} ${0.06 * h} ${-s * 0.03 * W} ${0.12 * h}`}
          fill="#f3e4b8"
          stroke="#8a5d12"
          strokeWidth="1.5"
        />
      ))}
      <circle
        cx="0"
        cy={-0.17 * h}
        r={0.06 * h}
        fill="#d9a441"
        stroke="#8a5d12"
        strokeWidth="1.5"
      />
      <path
        d={`M${-0.1 * W} ${-0.08 * h} q${0.1 * W} ${-0.14 * h} ${0.2 * W} 0`}
        fill="none"
        stroke="#8a5d12"
        strokeWidth="2"
      />
      {/* eave fascia with rafter ends */}
      <rect
        x={-0.64 * W}
        y={h}
        width={1.28 * W}
        height={0.07 * h}
        fill="#44291a"
      />
      {Array.from({ length: 15 }, (_, i) => -0.6 * W + (i * 1.2 * W) / 14).map(
        (x) => (
          <circle
            key={x}
            cx={x}
            cy={h + 0.035 * h}
            r={0.022 * h}
            fill="#f3e4b8"
          />
        ),
      )}
    </g>
  );
}

/** A round-canopied bodhi tree, planted at (x, y) on the ground. */
export function Tree({
  x,
  y,
  s = 1,
  tone = 0,
}: {
  x: number;
  y: number;
  s?: number;
  tone?: number;
}) {
  const greens = [
    ["#2f5a38", "#4f7d4a", "#8fb878"],
    ["#3a6a3c", "#5d8d54", "#a3c685"],
  ][tone % 2];
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path
        d="M-9 0 C-6 -40 -12 -70 -4 -110 L6 -110 C12 -70 8 -40 11 0Z"
        fill="#6b4426"
      />
      <path
        d="M0 -70 L-26 -104 M2 -82 L28 -112"
        stroke="#6b4426"
        strokeWidth="6"
        strokeLinecap="round"
      />
      {[
        [-46, -128, 40],
        [44, -132, 38],
        [0, -160, 52],
        [-22, -118, 38],
        [26, -116, 40],
      ].map(([cx, cy, r], i) => (
        <circle key={i} cx={cx} cy={cy} r={r} fill={greens[0]} />
      ))}
      {[
        [-40, -136, 30],
        [38, -140, 28],
        [0, -168, 40],
        [-14, -126, 28],
        [22, -124, 30],
      ].map(([cx, cy, r], i) => (
        <circle key={i} cx={cx} cy={cy} r={r} fill={greens[1]} />
      ))}
      {[
        [-12, -184, 20],
        [-48, -146, 14],
        [34, -156, 14],
        [8, -140, 12],
      ].map(([cx, cy, r], i) => (
        <circle
          key={i}
          cx={cx}
          cy={cy}
          r={r}
          fill={greens[2]}
          fillOpacity=".85"
        />
      ))}
    </g>
  );
}

/** Hanging paper lantern, swaying slowly. */
export function Lantern({
  x,
  y,
  delay = 0,
}: {
  x: number;
  y: number;
  delay?: number;
}) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <g className="lantern-sway" style={{ animationDelay: `${delay}s` }}>
        <line x1="0" y1="0" x2="0" y2="18" stroke="#44291a" strokeWidth="2" />
        <rect x="-7" y="16" width="14" height="5" rx="2" fill="#6b4426" />
        <ellipse
          cx="0"
          cy="36"
          rx="15"
          ry="17"
          fill="#f0b04a"
          stroke="#8a5d12"
          strokeWidth="1.5"
        />
        <ellipse
          cx="0"
          cy="36"
          rx="15"
          ry="17"
          fill="#fff3c4"
          className="glow-pulse"
          opacity=".6"
        />
        <path
          d="M-12 28 Q0 33 12 28 M-15 36 H15 M-12 44 Q0 39 12 44"
          fill="none"
          stroke="#8a5d12"
          strokeOpacity=".5"
        />
        <rect x="-7" y="51" width="14" height="5" rx="2" fill="#6b4426" />
        <path
          d="M0 56 v12 M-3 68 h6"
          stroke="#c8664a"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </g>
    </g>
  );
}
