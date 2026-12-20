"use client";
import { useEffect, useRef, useState } from "react";
import { Blossoms, RoomSign } from "./Scenery";
import CourtyardStage, { sizeAt, spotAt } from "./CourtyardStage";
import { useCourtyard } from "./CourtyardProvider";
import GenderChoice from "./GenderChoice";
import { NO_WALK } from "./TieuStage";
import { useTemple } from "./TempleContext";
import { ringBell } from "@/lib/bell";
import type { Dictionary } from "@/i18n/dictionaries";

/* ------------------------------------------------------------------ *
 *  The courtyard is a painting (public/art/san-chua.webp) under an SVG *
 *  of the same proportions (viewBox 1200 x 675) that brings it alive:  *
 *  glowing lanterns, ripples on the ponds, falling petals and a bell.  *
 * ------------------------------------------------------------------ */

/** Lights in the painting that breathe: [x, y, radius, opacity]. */
const GLOWS = [
  [600, 99, 70, 0.8], // the golden lotus on the gate
  [490, 202, 90, 0.7], // the rising sun
  [695, 317, 70, 0.6], // the pavilion
  [171, 482, 56, 0.9], // the two great lanterns
  [1037, 482, 56, 0.9],
  [488, 474, 30, 0.9], // the lanterns along the path
  [489, 429, 24, 0.9],
  [542, 394, 18, 0.9],
  [583, 376, 14, 0.9],
  [713, 401, 20, 0.9],
  [716, 378, 14, 0.9],
] as const;

/** The open water on both sides of the path, inside the gate. */
const PONDS = [
  "M295 372 L520 372 L555 390 L500 440 L480 480 L400 545 L330 590 L295 540Z",
  "M720 380 L905 380 L905 590 L830 545 L790 490 L700 440 L735 410Z",
];

const FALLING = [
  { x: 180, d: 0, s: 11, c: "#f7b8cb" },
  { x: 520, d: 3, s: 14, c: "#8fb878" },
  { x: 860, d: 6, s: 12, c: "#f7b8cb" },
  { x: 1020, d: 2, s: 15, c: "#f7b8cb" },
  { x: 340, d: 8, s: 13, c: "#f7b8cb" },
  { x: 700, d: 5, s: 16, c: "#f7b8cb" },
];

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
    // The painting is shorter than a screen, so drop the shared room's full-height
    // minimum and deep bottom padding; they only left a blank band under the scene.
    <section
      className="room room-yard"
      style={{ minHeight: 0, paddingBottom: "1rem" }}
    >
      <Blossoms />
      <RoomSign title={t.title} body={t.body} />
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
          className="yard-scene relative"
          onPointerDown={(e) =>
            (press.current = { x: e.clientX, y: e.clientY })
          }
          onClick={tap}
          onKeyDown={walk}
        >
          <svg
            ref={svg}
            viewBox="0 0 1200 675"
            role="img"
            aria-label={t.scene}
            className="block w-full md:rounded-2xl"
          >
            <defs>
              <radialGradient id="cy-glow">
                <stop offset="0" stopColor="#fff3bd" stopOpacity=".85" />
                <stop offset=".35" stopColor="#ffd97a" stopOpacity=".4" />
                <stop offset="1" stopColor="#ffd97a" stopOpacity="0" />
              </radialGradient>
            </defs>
            <image
              href="/art/san-chua.webp"
              width="1200"
              height="675"
              preserveAspectRatio="xMidYMid slice"
            />
            {GLOWS.map(([x, y, r, o], i) => (
              <circle
                key={`${x}-${y}`}
                cx={x}
                cy={y}
                r={r}
                opacity={o}
                fill="url(#cy-glow)"
                className="glow-pulse"
                style={{ animationDelay: `${-i * 0.7}s` }}
                pointerEvents="none"
              />
            ))}
            {ripples.map((r) => (
              <g key={r.id}>
                <ellipse className="ripple" cx={r.x} cy={r.y} rx="46" ry="14" />
                <ellipse
                  className="ripple"
                  cx={r.x}
                  cy={r.y}
                  rx="28"
                  ry="9"
                  style={{ animationDelay: ".25s" }}
                />
              </g>
            ))}
            {PONDS.map((d) => (
              <path
                key={d}
                d={d}
                fill="transparent"
                style={{ cursor: "pointer" }}
                onPointerDown={drop}
              />
            ))}
            {/* a bronze bell hanging from the blossom branch */}
            <g
              role="button"
              tabIndex={0}
              aria-label={t.bell}
              transform="translate(1095 88)"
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
                <path d="M0 0 V34" stroke="#5b3a22" strokeWidth="4" />
                <path
                  d="M-10 34 h20 c10 9 15 29 23 51 h-66 c8 -22 13 -42 23 -51Z"
                  fill="#c4933f"
                  stroke="#6b4a1c"
                  strokeWidth="2.5"
                />
                <path d="M-23 66 h46" stroke="#ffe6a3" strokeWidth="2" />
                <ellipse cx="0" cy="86" rx="33" ry="5" fill="#8a5d12" />
              </g>
              <rect x="-40" y="0" width="80" height="96" fill="transparent" />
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
      <p aria-hidden className="mt-3 mb-0 text-center text-sm text-wood">
        {t.hint} · {t.bell}
      </p>
    </section>
  );
}
