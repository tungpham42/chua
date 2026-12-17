"use client";
import { useEffect, useRef, useState } from "react";
import { CurvedRoof, Tree } from "./Architecture";
import { Blossoms, RoomSign, Vignette } from "./Scenery";
import CourtyardStage, { sizeAt, spotAt } from "./CourtyardStage";
import { useCourtyard } from "./CourtyardProvider";
import GenderChoice from "./GenderChoice";
import { NO_WALK } from "./TieuStage";
import { useTemple } from "./TempleContext";
import { ringBell } from "@/lib/bell";
import type { Dictionary } from "@/i18n/dictionaries";

/* ------------------------------------------------------------------ *
 *  The courtyard picture (viewBox 1200 x 640): a sunrise garden seen   *
 *  through a lotus-petal moon gate. A white pebble path winds between *
 *  lotus ponds, past glowing stone lanterns, to a pavilion.            *
 * ------------------------------------------------------------------ */

/** Rounds a coordinate, so the markup is the same on the server and in every browser. */
const f = (n: number) => Math.round(n * 10) / 10;
const rad = (d: number) => (d * Math.PI) / 180;

/** A tiny seeded random generator: the garden is "random" but identical on every render. */
function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** The winding path, from the pavilion steps (t = 0) to the front of the picture (t = 1). */
function at(t: number) {
  return {
    x: 600 + 88 * Math.sin(t * Math.PI * 2) * (1 - 0.35 * t),
    y: 312 + 328 * t,
    hw: 20 + 255 * Math.pow(t, 1.55),
  };
}

/** The outline of the path, widened by `extra` on both sides. */
function ribbon(extra: number) {
  const steps = 32;
  const left: string[] = [];
  const right: string[] = [];
  for (let i = 0; i <= steps; i++) {
    const p = at(i / steps);
    left.push(`${f(p.x - p.hw - extra)} ${f(p.y)}`);
    right.push(`${f(p.x + p.hw + extra)} ${f(p.y)}`);
  }
  return `M${left.join(" L")} L${right.reverse().join(" L")}Z`;
}
const PATH_BANK = ribbon(36);
const PATH_CURB = ribbon(9);
const PATH_BED = ribbon(0);

/** The lotus pond, an ellipse that the path crosses. */
const POOL = { cx: 585, cy: 488, rx: 465, ry: 172 };
const wet = (x: number, y: number, margin: number) =>
  ((x - POOL.cx) / (POOL.rx - margin)) ** 2 +
    ((y - POOL.cy) / (POOL.ry - margin)) ** 2 <
  1;

const PEBBLE_TONES = ["#fffdf6", "#f4efe2", "#e9e1cd", "#ffffff", "#f0e8d4"];
const PEBBLES = (() => {
  const r = rng(7);
  return Array.from({ length: 340 }, (_, i) => {
    const t = r();
    const p = at(t);
    const size = (1.2 + t * 3.8) * (0.7 + r() * 0.6);
    return {
      x: f(p.x + (r() * 2 - 1) * p.hw * 0.96),
      y: f(p.y),
      rx: f(size),
      ry: f(size * 0.7),
      c: PEBBLE_TONES[i % PEBBLE_TONES.length],
    };
  });
})();

const STONES = [0.07, 0.16, 0.26, 0.37, 0.48, 0.6, 0.72, 0.85, 0.96].map(
  (t, i) => {
    const p = at(t);
    const rx = Math.max(11, p.hw * 0.5);
    return {
      x: f(p.x + (i % 2 ? 1 : -1) * p.hw * 0.12),
      y: f(p.y),
      rx: f(rx),
      ry: f(rx * 0.3),
    };
  },
);

/** [how far down the path, side, extra distance from the bank] */
const LOTUS = (
  [
    [0.1, -1, 10],
    [0.1, 1, 20],
    [0.2, -1, 60],
    [0.2, 1, 15],
    [0.3, -1, 20],
    [0.3, 1, 70],
    [0.38, -1, 70],
    [0.46, 1, 10],
    [0.5, -1, 15],
    [0.56, 1, 60],
    [0.62, -1, 45],
    [0.7, 1, 10],
    [0.76, -1, 5],
    [0.84, 1, 35],
  ] as const
).flatMap(([t, side, extra], i) => {
  const p = at(t);
  const x = p.x + side * (p.hw + 58 + extra);
  const y = p.y + (i % 3) * 4;
  return wet(x, y, 26)
    ? [{ x: f(x), y: f(y), s: f(0.55 + t * 0.95), white: i % 4 === 2 }]
    : [];
});

const PADS = (() => {
  const r = rng(21);
  const out: { x: number; y: number; r: number; notch: number }[] = [];
  for (let i = 0; i < 80 && out.length < 28; i++) {
    const t = 0.08 + r() * 0.82;
    const side = r() < 0.5 ? -1 : 1;
    const p = at(t);
    const x = p.x + side * (p.hw + 52 + r() * 190);
    const y = p.y + (r() - 0.5) * 20;
    if (!wet(x, y, 16)) continue;
    out.push({
      x: f(x),
      y: f(y),
      r: f((9 + t * 34) * (0.7 + r() * 0.6)),
      notch: r() < 0.5 ? 1 : 0,
    });
  }
  return out;
})();

/** Stone lanterns lining the path, small in the distance and larger up close. */
const LAMPS = ([0.2, 0.42, 0.66] as const).flatMap((t, i) =>
  ([-1, 1] as const).map((side) => {
    const p = at(t);
    return {
      x: f(p.x + side * (p.hw + 22)),
      y: f(p.y + 6),
      s: f(0.42 + 0.62 * t),
      d: i * 0.7 + (side > 0 ? 0.3 : 0),
    };
  }),
);

const ROCKS = (
  [
    [0.3, 1, 0.7],
    [0.48, -1, 0.9],
    [0.62, 1, 0.9],
    [0.78, 1, 1.1],
  ] as const
).map(([t, side, s]) => {
  const p = at(t);
  return { x: f(p.x + side * (p.hw + 44)), y: f(p.y + 12), s };
});

const TREELINE = Array.from({ length: 22 }, (_, i) => ({
  x: f(20 + i * 55 + (i % 3) * 9),
  y: f(318 + (i % 2) * 6),
  r: f(20 + ((i * 7) % 12)),
  c: ["#6f9f5a", "#86b366", "#5d8d54"][i % 3],
}));

const SUN = { x: 455, y: 252 };
const RAYS = Array.from({ length: 9 }, (_, i) => {
  const a1 = rad(-165 + i * 17);
  const a2 = a1 + rad(7);
  const len = 520;
  return `M${SUN.x} ${SUN.y} L${f(SUN.x + Math.cos(a1) * len)} ${f(SUN.y + Math.sin(a1) * len)} L${f(SUN.x + Math.cos(a2) * len)} ${f(SUN.y + Math.sin(a2) * len)}Z`;
});

const SPARKLES = (() => {
  const r = rng(5);
  return Array.from({ length: 16 }, () => ({
    x: f(250 + r() * 700),
    y: f(150 + r() * 420),
    r: f(1.4 + r() * 1.8),
    d: f(r() * 4),
  }));
})();

/** The moon gate: a white marble ring with gold edges, and lotus petals opening around it. */
const ARCH_RING =
  "M210 610 C210 250 380 100 600 100 C820 100 990 250 990 610 L888 610 C888 290 760 160 600 160 C440 160 312 290 312 610Z";
const ARCH_INNER = "M312 610 C312 290 440 160 600 160 C760 160 888 290 888 610";
const PETAL = "M0 0 C-30 -20 -48 -78 -20 -138 C18 -104 46 -44 0 0Z";
const PETALS = [
  [212, 575, -72, 1],
  [224, 452, -60, 1.08],
  [282, 278, -40, 1.05],
  [380, 172, -24, 0.86],
  [480, 120, -10, 0.55],
] as const;

const FALLING = [
  { x: 180, d: 0, s: 11, c: "#f7b8cb" },
  { x: 520, d: 3, s: 14, c: "#8fb878" },
  { x: 860, d: 6, s: 12, c: "#f7b8cb" },
  { x: 1020, d: 2, s: 15, c: "#f7b8cb" },
  { x: 340, d: 8, s: 13, c: "#f7b8cb" },
  { x: 700, d: 5, s: 16, c: "#f7b8cb" },
];

/* ---------- small pieces of scenery ---------- */

/** A pink (or white) lotus flower, floating at (x, y). */
function Lotus({
  x,
  y,
  s = 1,
  white = false,
}: {
  x: number;
  y: number;
  s?: number;
  white?: boolean;
}) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <g className="lotus-bob">
        <ellipse
          cx="0"
          cy="2"
          rx="14"
          ry="3.5"
          fill="#2f6a58"
          fillOpacity=".25"
        />
        {[-64, 64, -34, 34, 0].map((a) => (
          <path
            key={a}
            d="M0 0 C-10 -8 -12 -26 0 -38 C12 -26 10 -8 0 0Z"
            transform={`rotate(${a})`}
            fill={white ? "url(#cy-lotusW)" : "url(#cy-lotus)"}
            stroke={white ? "#c9b27a" : "#d9739a"}
            strokeWidth=".7"
          />
        ))}
        <ellipse cx="0" cy="-9" rx="4" ry="5" fill="#ffd45a" />
        <circle cx="0" cy="-9" r="2" fill="#fff6c8" />
      </g>
    </g>
  );
}

function Koi({
  cx,
  cy,
  r,
  delay,
  color,
}: {
  cx: number;
  cy: number;
  r: number;
  delay: number;
  color: string;
}) {
  return (
    <g
      className="koi-orbit"
      style={{
        transformOrigin: `${cx}px ${cy}px`,
        animationDelay: `${delay}s`,
      }}
    >
      <g transform={`translate(${cx + r} ${cy})`}>
        <path d="M0 -14 L-7 -26 L7 -26Z" fill={color} fillOpacity=".8" />
        <ellipse cx="0" cy="0" rx="6" ry="14" fill={color} />
        <ellipse
          cx="0"
          cy="-2"
          rx="3.5"
          ry="6"
          fill="#fbf5e6"
          fillOpacity=".8"
        />
        <circle cx="-2" cy="9" r="1" fill="#3a2212" />
        <circle cx="2" cy="9" r="1" fill="#3a2212" />
      </g>
    </g>
  );
}

/** A stone lantern whose window glows. Drawn with its foot at (x, y). */
function StoneLantern({
  x,
  y,
  s = 1,
  delay = 0,
}: {
  x: number;
  y: number;
  s?: number;
  delay?: number;
}) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <circle
        cx="0"
        cy="-72"
        r="52"
        fill="url(#cy-lamp)"
        className="glow-pulse"
        style={{ animationDelay: `${delay}s` }}
      />
      <rect
        x="-24"
        y="-10"
        width="48"
        height="10"
        rx="2"
        fill="#b9b2a0"
        stroke="#8f8870"
      />
      <rect
        x="-15"
        y="-22"
        width="30"
        height="13"
        fill="#cfc8b6"
        stroke="#8f8870"
      />
      <rect
        x="-7"
        y="-50"
        width="14"
        height="29"
        fill="#c3bba8"
        stroke="#8f8870"
      />
      <rect
        x="-20"
        y="-58"
        width="40"
        height="9"
        rx="2"
        fill="#d6cfbd"
        stroke="#8f8870"
      />
      <rect
        x="-16"
        y="-87"
        width="32"
        height="30"
        fill="#cfc8b6"
        stroke="#8f8870"
      />
      <rect x="-9" y="-82" width="18" height="20" rx="2" fill="#ffd27a" />
      <rect
        x="-9"
        y="-82"
        width="18"
        height="20"
        rx="2"
        fill="#fff6d0"
        className="glow-pulse"
        style={{ animationDelay: `${delay}s` }}
      />
      <path d="M0 -82 V-62 M-9 -72 H9" stroke="#8f8870" strokeWidth="1.2" />
      <path
        d="M-32 -87 Q-26 -99 -10 -105 H10 Q26 -99 32 -87Z"
        fill="#bdb5a1"
        stroke="#8f8870"
      />
      <path d="M-10 -105 Q0 -122 10 -105Z" fill="#cfc8b6" stroke="#8f8870" />
      <circle cx="0" cy="-122" r="3.5" fill="#d6cfbd" stroke="#8f8870" />
    </g>
  );
}

function Rock({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx="0" cy="2" rx="40" ry="7" fill="#2f4a2a" fillOpacity=".3" />
      <path
        d="M-38 0 C-42 -22 -16 -40 6 -38 C30 -38 44 -18 38 0Z"
        fill="url(#cy-rock)"
        stroke="#7d786a"
        strokeWidth="1.2"
      />
      <path
        d="M-26 -22 C-14 -36 8 -38 22 -30 C6 -34 -12 -30 -26 -22Z"
        fill="#8fb35a"
        fillOpacity=".85"
      />
    </g>
  );
}

function Tuft({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {[-34, -20, -8, 4, 16, 28, 40].map((a, i) => (
        <path
          key={a}
          d={`M0 0 C${a * 0.2} -26 ${a * 0.5} -44 ${a} -${54 + (i % 3) * 12} C${a * 0.5 + 8} -40 8 -22 6 0Z`}
          fill={["#5f9a46", "#79b455", "#4a8438"][i % 3]}
        />
      ))}
    </g>
  );
}

/** A pink blossom cluster. */
function Bloom({ x, y, r }: { x: number; y: number; r: number }) {
  return (
    <g>
      <circle cx={x} cy={y} r={r} fill="#f3a9c2" />
      <circle
        cx={f(x - r * 0.3)}
        cy={f(y - r * 0.25)}
        r={f(r * 0.7)}
        fill="#f8c8d8"
      />
      <circle
        cx={f(x + r * 0.35)}
        cy={f(y + r * 0.2)}
        r={f(r * 0.45)}
        fill="#fde4ec"
      />
      <circle
        cx={f(x - r * 0.1)}
        cy={f(y + r * 0.3)}
        r={f(r * 0.18)}
        fill="#e57c9f"
      />
    </g>
  );
}

function BlossomTree({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path
        d="M-9 0 C-6 -34 -16 -64 -4 -104 L6 -104 C14 -64 6 -34 11 0Z"
        fill="#6b4426"
      />
      <path
        d="M0 -70 L-30 -108 M2 -84 L32 -116"
        stroke="#6b4426"
        strokeWidth="6"
        strokeLinecap="round"
      />
      {(
        [
          [-40, -122, 26],
          [36, -118, 26],
          [0, -142, 32],
          [-12, -104, 22],
          [24, -146, 20],
          [-46, -146, 18],
          [50, -140, 16],
        ] as const
      ).map(([bx, by, r]) => (
        <Bloom key={`${bx}${by}`} x={bx} y={by} r={r} />
      ))}
    </g>
  );
}

function Leaf({
  x,
  y,
  a,
  l,
  c,
}: {
  x: number;
  y: number;
  a: number;
  l: number;
  c: string;
}) {
  return (
    <path
      d={`M0 0 C${f(l * 0.2)} ${f(-l * 0.14)} ${f(l * 0.7)} ${f(-l * 0.14)} ${l} 0 C${f(l * 0.7)} ${f(l * 0.12)} ${f(l * 0.2)} ${f(l * 0.12)} 0 0Z`}
      transform={`translate(${x} ${y}) rotate(${a})`}
      fill={c}
      fillOpacity=".92"
    />
  );
}

/** One bamboo stalk that leans a little, with sprays of leaves near the top. */
function Stalk({
  x,
  y,
  h,
  lean = 0,
  w = 9,
}: {
  x: number;
  y: number;
  h: number;
  lean?: number;
  w?: number;
}) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${lean})`}>
      <rect
        x={-w / 2}
        y={-h}
        width={w}
        height={h}
        rx={w / 2}
        fill="#86b45e"
        stroke="#4a7a3c"
        strokeWidth="1.2"
      />
      <rect
        x={-w / 2}
        y={-h}
        width={w * 0.3}
        height={h}
        fill="#c4e496"
        fillOpacity=".5"
      />
      {[0.18, 0.36, 0.54, 0.72, 0.9].map((k) => (
        <rect
          key={k}
          x={-w / 2 - 1.5}
          y={-h * k}
          width={w + 3}
          height="3"
          rx="1.5"
          fill="#4a7a3c"
        />
      ))}
      {[0.62, 0.78, 0.94].map((k, j) => (
        <g key={k} transform={`translate(0 ${-h * k})`}>
          {[-40, -12, 16].flatMap((a, i) =>
            [a, 180 - a].map((ang) => (
              <Leaf
                key={`${ang}`}
                x={0}
                y={0}
                a={ang}
                l={40 + ((i + j) % 2) * 10}
                c={(i + j) % 2 ? "#4f8a3f" : "#6fa850"}
              />
            )),
          )}
        </g>
      ))}
    </g>
  );
}

const ARROWS: Record<string, [number, number]> = {
  ArrowLeft: [-0.05, 0],
  ArrowRight: [0.05, 0],
  ArrowUp: [0, -0.1],
  ArrowDown: [0, 0.1],
};

export default function Courtyard({ t }: { t: Dictionary["courtyard"] }) {
  const { bows } = useTemple();
  const { status, me, members, visitors, needsGender, enter, moveTo } =
    useCourtyard();
  const scroller = useRef<HTMLDivElement>(null);
  const scene = useRef<HTMLDivElement>(null);
  const press = useRef<{ x: number; y: number } | null>(null);
  const [ripples, setRipples] = useState<
    { id: number; x: number; y: number }[]
  >([]);
  const [ringing, setRinging] = useState(0);
  const svg = useRef<SVGSVGElement>(null);
  const next = useRef(0);

  function drop(e: React.PointerEvent<SVGElement>) {
    const el = svg.current;
    const m = el?.getScreenCTM();
    if (!el || !m) return;
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse());
    const id = next.current++;
    setRipples((r) => [...r.slice(-5), { id, x: p.x, y: p.y }]);
    setTimeout(() => setRipples((r) => r.filter((q) => q.id !== id)), 2500);
  }
  // On a narrow screen the courtyard is wider than the page: start in the middle of it.
  useEffect(() => {
    const el = scroller.current;
    if (el) el.scrollLeft = (el.scrollWidth - el.clientWidth) / 2;
  }, []);
  /** Keeps our own novice on screen as it walks. x is 0 to 1 across the picture. */
  function follow(x: number) {
    const el = scroller.current;
    if (!el) return;
    const at = x * el.scrollWidth - el.scrollLeft;
    const margin = el.clientWidth * 0.2;
    if (at < margin) el.scrollLeft += at - margin;
    else if (at > el.clientWidth - margin)
      el.scrollLeft += at - el.clientWidth + margin;
  }
  /** A click or tap on the grounds: a novice bows, and anywhere else is somewhere to walk to. */
  function tap(e: React.MouseEvent<HTMLDivElement>) {
    const from = press.current;
    press.current = null;
    // A drag (scrolling a narrow screen) is not a tap.
    if (from && Math.hypot(e.clientX - from.x, e.clientY - from.y) > 10) return;
    if ((e.target as Element).closest(NO_WALK)) return;
    const r = scene.current!.getBoundingClientRect();
    moveTo(
      spotAt((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height),
    );
  }
  function walk(e: React.KeyboardEvent) {
    const step = ARROWS[e.key];
    const self = me ? visitors.current.get(me) : undefined;
    if (!step || !self) return;
    e.preventDefault();
    // Start from inside the grounds, so that a step is never lost at an edge.
    moveTo({
      u: self.u + step[0] * (64 / sizeAt(self.v) + 0.3),
      v: self.v + step[1],
    });
  }
  function ring() {
    ringBell(150);
    setRinging((n) => n + 1);
  }

  return (
    <section className="room room-yard">
      <Blossoms />
      <RoomSign title={t.title} body={t.body} />
      <Vignette art="san" className="relative mx-auto max-w-md" />
      <div className="relative mx-auto max-w-5xl px-5 py-4 text-center">
        <div role="status" className="mt-4 text-sm text-leaf-dark">
          {status === "joining" && <p>{t.joining}</p>}
          {status === "error" && <p>{t.joinError}</p>}
          {status === "admin" && <p>{t.adminBlocked}</p>}
          {status === "joined" && me && (
            <p>
              {t.youAre.replace("{name}", visitors.current.get(me)?.name ?? "")}{" "}
              · {t.count.replace("{n}", String(members.length))}
            </p>
          )}
          {status !== "joined" &&
            status !== "joining" &&
            members.length > 0 && (
              <p>{t.count.replace("{n}", String(members.length))}</p>
            )}
        </div>
        {(status === "idle" || status === "error") &&
          (needsGender ? (
            <GenderChoice t={t} onChoose={enter} />
          ) : (
            <button
              type="button"
              onClick={() => enter()}
              className="btn-primary mt-3"
            >
              {status === "error" ? t.retry : t.join}
            </button>
          ))}
      </div>

      <div ref={scroller} className="mx-auto max-w-6xl overflow-x-auto">
        <div
          ref={scene}
          role="group"
          tabIndex={0}
          aria-label={t.hint}
          className="relative min-w-[46rem]"
          onPointerDown={(e) =>
            (press.current = { x: e.clientX, y: e.clientY })
          }
          onClick={tap}
          onKeyDown={walk}
        >
          <svg
            ref={svg}
            viewBox="0 0 1200 640"
            role="img"
            aria-label={t.scene}
            className="block w-full md:[mask-image:linear-gradient(90deg,transparent,#000_7%,#000_93%,transparent)]"
          >
            {" "}
            <defs>
              <linearGradient id="cy-sky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#fdf2d6" stopOpacity="0" />
                <stop offset=".35" stopColor="#fff0c2" />
                <stop offset="1" stopColor="#fff8e0" />
              </linearGradient>
              <radialGradient id="cy-sun">
                <stop offset="0" stopColor="#fffbe6" />
                <stop offset=".25" stopColor="#ffefb0" stopOpacity=".85" />
                <stop offset="1" stopColor="#ffe9a0" stopOpacity="0" />
              </radialGradient>
              <linearGradient id="cy-lawn" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#b2d474" />
                <stop offset="1" stopColor="#5f9250" />
              </linearGradient>
              <linearGradient id="cy-water" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#e2f6e6" />
                <stop offset=".45" stopColor="#8fcdb6" />
                <stop offset="1" stopColor="#3f8f8a" />
              </linearGradient>
              <linearGradient id="cy-marble" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="#fffdf5" />
                <stop offset=".55" stopColor="#f9edcf" />
                <stop offset="1" stopColor="#f0dcae" />
              </linearGradient>
              <linearGradient id="cy-lotus" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#fff2f6" />
                <stop offset="1" stopColor="#ef88ad" />
              </linearGradient>
              <linearGradient id="cy-lotusW" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#ffffff" />
                <stop offset="1" stopColor="#f6e8c8" />
              </linearGradient>
              <radialGradient id="cy-lamp">
                <stop offset="0" stopColor="#ffd27a" stopOpacity=".8" />
                <stop offset="1" stopColor="#ffd27a" stopOpacity="0" />
              </radialGradient>
              <radialGradient id="cy-halo">
                <stop offset=".55" stopColor="#ffe9a0" stopOpacity="0" />
                <stop offset=".8" stopColor="#ffe9a0" stopOpacity=".35" />
                <stop offset="1" stopColor="#ffe9a0" stopOpacity="0" />
              </radialGradient>
              <radialGradient id="cy-bloom">
                <stop offset="0" stopColor="#fffbe0" />
                <stop offset=".35" stopColor="#ffe48a" stopOpacity=".85" />
                <stop offset="1" stopColor="#ffd45a" stopOpacity="0" />
              </radialGradient>
              <linearGradient id="cy-rock" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="#d6d1c3" />
                <stop offset="1" stopColor="#8f8a7c" />
              </linearGradient>
            </defs>
            {/* the sky, and the sun just coming up behind the hills */}
            <rect x="0" y="0" width="1200" height="340" fill="url(#cy-sky)" />
            <circle cx={SUN.x} cy={SUN.y} r="230" fill="url(#cy-sun)" />
            {RAYS.map((d, i) => (
              <path
                key={d}
                d={d}
                fill="#fff8d0"
                fillOpacity=".16"
                className="glow-pulse"
                style={{ animationDelay: `${-i * 0.7}s` }}
              />
            ))}
            <circle cx={SUN.x} cy={SUN.y} r="24" fill="#fffbe0" />
            {/* hazy mountains */}
            <path
              d="M0 300 C120 250 220 262 330 270 S520 232 640 238 S900 242 1010 264 S1130 262 1200 282 V340 H0Z"
              fill="#c3d9bd"
              fillOpacity=".85"
            />
            <path
              d="M0 316 C140 282 250 292 380 288 S600 268 760 282 S1040 280 1200 300 V340 H0Z"
              fill="#a3c79c"
            />
            {/* lawn and a line of trees on the far bank */}
            <rect
              x="0"
              y="298"
              width="1200"
              height="342"
              fill="url(#cy-lawn)"
            />
            {TREELINE.map((b) => (
              <circle key={b.x} cx={b.x} cy={b.y} r={b.r} fill={b.c} />
            ))}
            <Tree x={1110} y={330} s={0.75} tone={1} />
            {/* a gnarled bonsai on the left bank */}
            <g transform="translate(352 340)">
              <path
                d="M-4 0 C-16 -14 10 -22 -2 -36 C-12 -46 6 -52 14 -60"
                stroke="#6b4426"
                strokeWidth="7"
                fill="none"
                strokeLinecap="round"
              />
              <ellipse cx="14" cy="-68" rx="40" ry="16" fill="#3f6a3a" />
              <ellipse cx="-22" cy="-44" rx="28" ry="11" fill="#4f7d4a" />
              <ellipse cx="34" cy="-50" rx="24" ry="10" fill="#4f7d4a" />
              <ellipse
                cx="10"
                cy="-72"
                rx="28"
                ry="9"
                fill="#8fb878"
                fillOpacity=".8"
              />
            </g>
            <BlossomTree x={835} y={336} s={0.75} />
            {/* the pavilion at the far end of the path, lit by the morning */}
            <g>
              <ellipse
                cx="600"
                cy="262"
                rx="170"
                ry="80"
                fill="url(#cy-sun)"
                className="glow-pulse"
              />
              <rect
                x="496"
                y="304"
                width="208"
                height="8"
                fill="#d8ceb4"
                stroke="#b3a789"
              />
              <rect x="566" y="311" width="68" height="3" fill="#e7dfc8" />
              <rect x="520" y="282" width="160" height="24" fill="#6b4426" />
              <rect x="526" y="286" width="148" height="20" fill="#ffcf75" />
              <rect
                x="526"
                y="286"
                width="148"
                height="20"
                fill="#fff3c4"
                className="glow-pulse"
              />
              {[524, 562, 600, 638, 676].map((x) => (
                <rect
                  key={x}
                  x={x - 4}
                  y="282"
                  width="8"
                  height="24"
                  fill="#9a5f3a"
                  stroke="#d9a441"
                  strokeWidth=".8"
                />
              ))}
              <rect x="566" y="232" width="68" height="24" fill="#6b4426" />
              <rect x="571" y="236" width="58" height="20" fill="#ffcf75" />
              {[570, 600, 630].map((x) => (
                <rect
                  key={x}
                  x={x - 3}
                  y="232"
                  width="6"
                  height="24"
                  fill="#9a5f3a"
                  stroke="#d9a441"
                  strokeWidth=".8"
                />
              ))}
              <CurvedRoof cx={600} y={256} w={250} h={36} tile="#6e7684" />
              <CurvedRoof cx={600} y={214} w={150} h={26} tile="#6e7684" />
              <path d="M600 214 V194" stroke="#d9a441" strokeWidth="3" />
              <circle cx="600" cy="192" r="4" fill="#f0c04a" />
            </g>
            {/* the lotus pond */}
            <ellipse
              cx={POOL.cx}
              cy={POOL.cy}
              rx={POOL.rx}
              ry={POOL.ry}
              fill="url(#cy-water)"
              stroke="#7aa64a"
              strokeWidth="10"
            />
            <ellipse
              cx="470"
              cy="360"
              rx="130"
              ry="12"
              fill="#fff6c8"
              fillOpacity=".5"
            />
            <ellipse
              cx="760"
              cy="372"
              rx="90"
              ry="9"
              fill="#fff6c8"
              fillOpacity=".4"
            />
            <path
              d="M200 520 q40 -8 80 0 M880 500 q40 -8 76 0 M300 600 q30 -6 60 0"
              stroke="#fff"
              strokeOpacity=".45"
              fill="none"
              strokeLinecap="round"
              strokeWidth="2"
            />
            <g
              transform={`translate(260 545) scale(1 .36) translate(-260 -545)`}
            >
              <Koi cx={260} cy={545} r={55} delay={0} color="#ec7a3c" />
              <Koi cx={260} cy={545} r={34} delay={-14} color="#f3b04a" />
            </g>
            <g
              transform={`translate(880 548) scale(1 .36) translate(-880 -548)`}
            >
              <Koi cx={880} cy={548} r={60} delay={-6} color="#f3b04a" />
              <Koi cx={880} cy={548} r={38} delay={-21} color="#ec7a3c" />
            </g>
            {ripples.map((r) => (
              <g key={r.id}>
                <ellipse className="ripple" cx={r.x} cy={r.y} rx="70" ry="22" />
                <ellipse
                  className="ripple"
                  cx={r.x}
                  cy={r.y}
                  rx="44"
                  ry="14"
                  style={{ animationDelay: ".25s" }}
                />
              </g>
            ))}
            <ellipse
              cx={POOL.cx}
              cy={POOL.cy}
              rx={POOL.rx}
              ry={POOL.ry}
              fill="transparent"
              style={{ cursor: "pointer" }}
              onPointerDown={drop}
            />
            {/* the white pebble path, with stepping stones */}
            <path d={PATH_BANK} fill="#7fa94f" />
            <path d={PATH_CURB} fill="#a89f86" />
            <path d={PATH_BED} fill="#f4efe2" />
            {PEBBLES.map((p, i) => (
              <ellipse
                key={i}
                cx={p.x}
                cy={p.y}
                rx={p.rx}
                ry={p.ry}
                fill={p.c}
                stroke="#cfc6ae"
                strokeWidth=".5"
              />
            ))}
            {STONES.map((s) => (
              <g key={s.y}>
                <ellipse
                  cx={s.x + 2}
                  cy={s.y + 3}
                  rx={s.rx}
                  ry={s.ry}
                  fill="#8d8670"
                  fillOpacity=".35"
                />
                <ellipse
                  cx={s.x}
                  cy={s.y}
                  rx={s.rx}
                  ry={s.ry}
                  fill="#e2dccb"
                  stroke="#aaa38d"
                  strokeWidth="1.2"
                />
                <ellipse
                  cx={f(s.x - s.rx * 0.15)}
                  cy={f(s.y - s.ry * 0.25)}
                  rx={f(s.rx * 0.7)}
                  ry={f(s.ry * 0.45)}
                  fill="#f3eee0"
                  fillOpacity=".7"
                />
              </g>
            ))}
            {/* lily pads and lotus flowers */}
            <g pointerEvents="none">
              {PADS.map((p) => (
                <g key={`${p.x}${p.y}`} className="lotus-bob">
                  <ellipse
                    cx={p.x}
                    cy={p.y}
                    rx={p.r}
                    ry={f(p.r * 0.4)}
                    fill="#4f9a55"
                    stroke="#2f6a3e"
                    strokeWidth="1"
                  />
                  <ellipse
                    cx={f(p.x - p.r * 0.15)}
                    cy={f(p.y - p.r * 0.06)}
                    rx={f(p.r * 0.7)}
                    ry={f(p.r * 0.26)}
                    fill="#7cc06a"
                    fillOpacity=".55"
                  />
                  <path
                    d={`M${p.x} ${p.y} L${f(p.x + p.r * 0.95)} ${f(p.y - p.r * (p.notch ? 0.12 : 0.22))}`}
                    stroke="#d9efc4"
                    strokeWidth="1"
                  />
                </g>
              ))}
              {LOTUS.map((l) => (
                <Lotus
                  key={`${l.x}${l.y}`}
                  x={l.x}
                  y={l.y}
                  s={l.s}
                  white={l.white}
                />
              ))}
            </g>
            {/* rocks and the small lanterns beside the path */}
            {ROCKS.map((r) => (
              <Rock key={`${r.x}${r.y}`} x={r.x} y={r.y} s={r.s} />
            ))}
            {LAMPS.map((l) => (
              <StoneLantern
                key={`${l.x}${l.y}`}
                x={l.x}
                y={l.y}
                s={l.s}
                delay={l.d}
              />
            ))}
            {/* bell tower on the right bank */}
            <g transform="translate(1105 215) scale(.6)">
              <rect
                x="-86"
                y="522"
                width="172"
                height="14"
                rx="3"
                fill="#cbbd9b"
                stroke="#8c7b57"
              />
              {[-72, 72].map((x) => (
                <rect
                  key={x}
                  x={x - 7}
                  y="454"
                  width="14"
                  height="70"
                  fill="#6b4426"
                />
              ))}
              <rect x="-80" y="448" width="160" height="12" fill="#5a3820" />
              <CurvedRoof cx={0} y={398} w={190} h={52} />
              <g
                role="button"
                tabIndex={0}
                aria-label={t.bell}
                style={{ cursor: "pointer" }}
                onClick={ring}
                onKeyDown={(e) =>
                  (e.key === "Enter" || e.key === " ") &&
                  (e.preventDefault(), ring())
                }
              >
                <g
                  key={ringing}
                  className={`bell-swing ${ringing ? "ringing" : ""}`}
                >
                  <line
                    x1="0"
                    y1="460"
                    x2="0"
                    y2="474"
                    stroke="#44291a"
                    strokeWidth="4"
                  />
                  <path
                    d="M-8 474 h16 c8 8 14 24 20 42 h-56 c6 -18 12 -34 20 -42Z"
                    fill="#b98a3e"
                    stroke="#6b4a1c"
                    strokeWidth="2"
                  />
                  <path d="M-26 496 h52" stroke="#6b4a1c" strokeOpacity=".6" />
                  <ellipse cx="0" cy="517" rx="28" ry="4" fill="#8a5d12" />
                </g>
                <rect
                  x="-50"
                  y="460"
                  width="100"
                  height="70"
                  fill="transparent"
                />
              </g>
            </g>
            {/* the lotus-petal moon gate */}
            <ellipse
              cx="600"
              cy="340"
              rx="430"
              ry="340"
              fill="url(#cy-halo)"
              className="glow-pulse"
              pointerEvents="none"
            />
            <ellipse cx="262" cy="614" rx="124" ry="28" fill="#7fa94f" />
            <ellipse cx="938" cy="614" rx="124" ry="28" fill="#7fa94f" />
            {[false, true].map((mirror) => (
              <g
                key={String(mirror)}
                transform={mirror ? "translate(1200 0) scale(-1 1)" : undefined}
              >
                {PETALS.map(([px, py, a, s]) => (
                  <g
                    key={`${px}${py}`}
                    transform={`translate(${px} ${py}) rotate(${a}) scale(${s})`}
                  >
                    <path
                      d={PETAL}
                      fill="url(#cy-marble)"
                      stroke="#e9b94a"
                      strokeWidth="2.5"
                      strokeLinejoin="round"
                    />
                    <path
                      d="M0 -6 C-6 -40 -8 -80 -14 -122"
                      fill="none"
                      stroke="#e9b94a"
                      strokeOpacity=".5"
                      strokeWidth="1.2"
                    />
                    <path
                      d="M-3 -10 C-24 -30 -38 -70 -18 -120"
                      fill="none"
                      stroke="#fff"
                      strokeOpacity=".7"
                      strokeWidth="3"
                    />
                  </g>
                ))}
              </g>
            ))}
            <path
              d="M0 0 C-40 -8 -58 -50 0 -92 C58 -50 40 -8 0 0Z"
              transform="translate(600 106)"
              fill="url(#cy-marble)"
              stroke="#e9b94a"
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
            <path
              d={ARCH_RING}
              fill="url(#cy-marble)"
              stroke="#e9b94a"
              strokeWidth="3"
              strokeLinejoin="round"
            />
            <path
              d={ARCH_INNER}
              fill="none"
              stroke="#fff3b8"
              strokeOpacity=".55"
              strokeWidth="9"
              className="glow-pulse"
            />
            <path d={ARCH_INNER} fill="none" stroke="#f2c14e" strokeWidth="3" />
            <path
              d="M232 590 C232 290 392 126 600 126 C808 126 968 290 968 590"
              fill="none"
              stroke="#fff"
              strokeOpacity=".7"
              strokeWidth="2.5"
            />
            {/* the golden lotus on top of the gate */}
            <g transform="translate(600 114)">
              <circle r="74" fill="url(#cy-bloom)" className="glow-pulse" />
              {[false, true].map((mirror) => (
                <g
                  key={String(mirror)}
                  transform={mirror ? "scale(-1 1)" : undefined}
                >
                  <path
                    d="M0 18 C-70 6 -72 -40 -40 -56 C-34 -34 -14 -14 0 18Z"
                    fill="url(#cy-marble)"
                    stroke="#e9b94a"
                    strokeWidth="2"
                  />
                  <path
                    d="M0 18 C-48 8 -52 -26 -28 -42 C-22 -26 -10 -10 0 18Z"
                    fill="#fff3c4"
                    stroke="#e9b94a"
                    strokeWidth="1.5"
                  />
                </g>
              ))}
              <path
                d="M0 18 C-26 0 -28 -34 0 -64 C28 -34 26 0 0 18Z"
                fill="url(#cy-marble)"
                stroke="#e9b94a"
                strokeWidth="2"
              />
              <circle cx="0" cy="-14" r="14" fill="url(#cy-bloom)" />
              <circle cx="0" cy="-14" r="6" fill="#fffbe0" />
            </g>
            <rect
              x="198"
              y="592"
              width="128"
              height="30"
              rx="4"
              fill="#efe2c2"
              stroke="#e9b94a"
              strokeWidth="2"
            />
            <rect
              x="874"
              y="592"
              width="128"
              height="30"
              rx="4"
              fill="#efe2c2"
              stroke="#e9b94a"
              strokeWidth="2"
            />
            {/* the big lanterns by the gate, on their rocks */}
            <Rock x={186} y={618} s={1.5} />
            <Rock x={1014} y={618} s={1.4} />
            <StoneLantern x={186} y={590} s={1.15} delay={0} />
            <StoneLantern x={1014} y={590} s={1.1} delay={1.2} />
            <Tuft x={96} y={632} s={0.7} />
            <Tuft x={330} y={636} s={0.55} />
            <Tuft x={872} y={636} s={0.55} />
            <Tuft x={1106} y={632} s={0.7} />
            {/* golden dust in the morning light */}
            {SPARKLES.map((p) => (
              <circle
                key={`${p.x}${p.y}`}
                cx={p.x}
                cy={p.y}
                r={p.r}
                fill="#fff2a8"
                className="glow-pulse"
                style={{ animationDelay: `${-p.d}s` }}
                pointerEvents="none"
              />
            ))}
            {/* foreground: bamboo on the left, a blossoming branch on the right */}
            <g pointerEvents="none">
              <Stalk x={30} y={566} h={440} lean={8} w={10} />
              <Stalk x={66} y={546} h={500} lean={5} w={11} />
              <Stalk x={106} y={560} h={400} lean={3} w={9} />
              <path
                d="M1210 44 C1130 58 1070 40 990 96 C960 118 940 112 912 140"
                stroke="#5b3a22"
                strokeWidth="9"
                fill="none"
                strokeLinecap="round"
              />
              <path
                d="M1090 52 C1080 90 1050 100 1030 130 M1000 90 C990 62 972 52 950 46"
                stroke="#5b3a22"
                strokeWidth="5"
                fill="none"
                strokeLinecap="round"
              />
              {(
                [
                  [1168, 50, 26],
                  [1112, 60, 22],
                  [1062, 52, 28],
                  [1020, 94, 24],
                  [968, 106, 22],
                  [930, 134, 18],
                  [1040, 130, 16],
                  [1092, 100, 16],
                  [982, 58, 18],
                  [1178, 106, 18],
                ] as const
              ).map(([bx, by, r]) => (
                <Bloom key={`${bx}${by}`} x={bx} y={by} r={r} />
              ))}
              {(
                [
                  [1130, 86, 30],
                  [1000, 130, 150],
                  [1070, 18, -30],
                  [950, 84, 200],
                ] as const
              ).map(([lx, ly, a]) => (
                <Leaf
                  key={`${lx}${ly}`}
                  x={lx}
                  y={ly}
                  a={a}
                  l={30}
                  c="#6fa850"
                />
              ))}
            </g>
            {/* falling blossom petals, bodhi leaves and a butterfly */}
            {FALLING.map((p) => (
              <g key={p.x} transform={`translate(${p.x} 120)`}>
                <path
                  className="leaf-fall"
                  style={{
                    animationDuration: `${p.s}s`,
                    animationDelay: `${-p.d}s`,
                  }}
                  d="M0 0 C-7 -3 -8 -11 0 -17 C8 -11 7 -3 0 0Z"
                  fill={p.c}
                  stroke={p.c === "#8fb878" ? "#3f6a3a" : "#d9739a"}
                  strokeWidth=".8"
                />
              </g>
            ))}
            <g transform="translate(560 420)">
              <g className="flutter">
                <path
                  className="wing"
                  d="M0 0 C-10 -10 -14 -2 -8 4 C-4 6 -1 4 0 0Z"
                  fill="#f0b04a"
                />
                <path
                  className="wing"
                  d="M0 0 C10 -10 14 -2 8 4 C4 6 1 4 0 0Z"
                  fill="#f0b04a"
                />
              </g>
            </g>
          </svg>

          <CourtyardStage
            label={t.novices}
            you={t.you}
            bow={bows}
            onWalk={follow}
          />
        </div>
      </div>
      <ul className="sr-only" aria-label={t.novices}>
        {members.map((m) => (
          <li key={m.uid}>{m.name}</li>
        ))}
      </ul>
      <p aria-hidden className="mt-3 text-center text-sm text-wood">
        {t.hint} · {t.bell}
      </p>
    </section>
  );
}
