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

const POND = { x: 270, y: 500, rx: 230, ry: 80 };

const pads = [
  [170, 490, 26, 0],
  [250, 470, 22, 1],
  [330, 520, 28, 0],
  [400, 490, 20, 0],
  [200, 535, 22, 1],
  [290, 505, 18, 0],
  [120, 510, 18, 0],
  [380, 540, 18, 1],
] as const;
const blooms = [
  [170, 482, "#e58aa0"],
  [330, 512, "#fbf5e6"],
  [250, 462, "#f0a8b8"],
  [400, 482, "#e58aa0"],
] as const;

function Lotus({ x, y, c }: { x: number; y: number; c: string }) {
  return (
    <g transform={`translate(${x} ${y})`} className="lotus-bob">
      <path
        d="M0 0 C-14 -4 -16 -18 0 -26 C16 -18 14 -4 0 0Z"
        fill={c}
        stroke="#a85a70"
        strokeWidth=".8"
      />
      <path
        d="M0 0 C-22 2 -26 -12 -12 -22 C-12 -10 -6 -4 0 0Z M0 0 C22 2 26 -12 12 -22 C12 -10 6 -4 0 0Z"
        fill={c}
        fillOpacity=".85"
        stroke="#a85a70"
        strokeWidth=".8"
      />
      <circle cx="0" cy="-8" r="3" fill="#d9a441" />
    </g>
  );
}

function Koi({ r, delay, color }: { r: number; delay: number; color: string }) {
  return (
    <g
      className="koi-orbit"
      style={{
        transformOrigin: `${POND.x}px ${POND.y}px`,
        animationDelay: `${delay}s`,
      }}
    >
      <g transform={`translate(${POND.x + r} ${POND.y})`}>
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

function Bamboo({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {[-16, -6, 6, 17].map((dx, i) => {
        const h = 130 + (i % 2) * 30;
        return (
          <g key={dx}>
            <rect
              x={dx - 3}
              y={-h}
              width="6"
              height={h}
              rx="3"
              fill="#7fae62"
              stroke="#3f6a3a"
            />
            {[0.2, 0.45, 0.7].map((f) => (
              <rect
                key={f}
                x={dx - 4}
                y={-h * f}
                width="8"
                height="3"
                fill="#3f6a3a"
              />
            ))}
            <path
              d={`M${dx} ${-h * 0.8} q${dx < 0 ? -28 : 28} -6 ${dx < 0 ? -40 : 40} 8 M${dx} ${-h * 0.62} q${dx < 0 ? -24 : 24} -14 ${dx < 0 ? -34 : 34} -4`}
              fill="none"
              stroke="#4f7d4a"
              strokeWidth="6"
              strokeLinecap="round"
            />
          </g>
        );
      })}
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

  const slabs = Array.from(
    { length: 9 },
    (_, i) => 300 + 340 * Math.pow(i / 9, 1.7),
  );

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
            <defs>
              <linearGradient id="water" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#9fd6c8" />
                <stop offset="1" stopColor="#4f9a92" />
              </linearGradient>
              <linearGradient id="lawn" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#a9cf85" />
                <stop offset="1" stopColor="#6f9c63" />
              </linearGradient>
            </defs>

            {/* far hills and lawn */}
            <path
              d="M0 250 C160 190 300 240 470 200 S800 170 960 220 1100 200 1200 230 V320 H0Z"
              fill="#b9d3a0"
            />
            <rect x="0" y="290" width="1200" height="350" fill="url(#lawn)" />
            <Tree x={110} y={330} s={0.8} />
            <Tree x={1110} y={326} s={0.75} tone={1} />

            {/* the main hall at the far end of the path */}
            <g>
              <rect x="520" y="296" width="160" height="12" fill="#cbbd9b" />
              <rect x="480" y="232" width="240" height="66" fill="#f3e4b8" />
              {[490, 560, 624, 690].map((x) => (
                <rect
                  key={x}
                  x={x - 6}
                  y="232"
                  width="12"
                  height="66"
                  fill="#6b4426"
                />
              ))}
              <rect
                x="572"
                y="244"
                width="56"
                height="54"
                fill="#8a5a34"
                stroke="#44291a"
                strokeWidth="2"
              />
              <path d="M600 244 V298" stroke="#44291a" strokeWidth="2" />
              {[512, 656].map((x) => (
                <rect
                  key={x}
                  x={x - 18}
                  y="250"
                  width="36"
                  height="30"
                  rx="2"
                  fill="#a67c52"
                  stroke="#5a3820"
                />
              ))}
              <CurvedRoof cx={600} y={142} w={330} h={90} />
              <rect
                x="586"
                y="222"
                width="28"
                height="10"
                fill="#3a2212"
                stroke="#d9a441"
              />
            </g>

            {/* the stone path: slabs getting larger as they come towards us */}
            <path
              d="M575 300 H625 L905 640 H295Z"
              fill="#e8dcba"
              stroke="#c9b98f"
              strokeWidth="2"
            />
            {slabs.slice(1).map((y) => {
              const k = (y - 300) / 340;
              return (
                <path
                  key={y}
                  d={`M${575 - 280 * k} ${y} H${625 + 280 * k}`}
                  stroke="#c9b98f"
                  strokeWidth={1 + k * 2}
                />
              );
            })}
            {slabs.slice(0, -1).map((y, i) => {
              const k = (y - 300) / 340;
              const k2 = (slabs[i + 1] - 300) / 340;
              return [-0.5, 0, 0.5].map((f) => (
                <path
                  key={`${y}${f}`}
                  d={`M${600 + f * 50 + f * 280 * k} ${y} L${600 + f * 50 + f * 280 * k2} ${slabs[i + 1]}`}
                  stroke="#d4c59b"
                  strokeWidth={1 + k * 1.5}
                />
              ));
            })}

            {/* garden */}
            <Bamboo x={980} y={410} />
            <Bamboo x={1060} y={430} s={0.85} />
            <Tree x={940} y={380} s={0.9} tone={1} />
            <g transform="translate(880 520)">
              <rect x="-14" y="-6" width="28" height="8" fill="#bdb094" />
              <rect x="-6" y="-40" width="12" height="36" fill="#cbbd9b" />
              <rect
                x="-18"
                y="-64"
                width="36"
                height="26"
                rx="3"
                fill="#cbbd9b"
                stroke="#8c7b57"
              />
              <rect
                x="-8"
                y="-58"
                width="16"
                height="14"
                fill="#f0b04a"
                className="glow-pulse"
              />
              <path
                d="M-24 -64 L0 -84 L24 -64Z"
                fill="#bdb094"
                stroke="#8c7b57"
              />
            </g>
            <g transform="translate(780 470)">
              <path
                d="M-30 0 h60 l-8 28 h-44Z"
                fill="#9a5f3a"
                stroke="#5a3820"
                strokeWidth="2"
              />
              <path
                d="M0 0 C-30 -10 -34 -40 -8 -50 C-2 -62 20 -60 24 -46 C42 -36 34 -8 0 0Z"
                fill="#3f6a3a"
              />
              <circle cx="-4" cy="-30" r="12" fill="#4f7d4a" />
              <circle cx="14" cy="-38" r="9" fill="#6e9e5c" />
            </g>
            {[
              [720, 560, "#e58aa0"],
              [748, 572, "#f3e4b8"],
              [776, 560, "#d9a441"],
              [804, 574, "#e58aa0"],
            ].map(([x, y, c]) => (
              <g key={x as number} transform={`translate(${x} ${y})`}>
                <path d="M0 0 V14" stroke="#3f6a3a" strokeWidth="2" />
                {[0, 72, 144, 216, 288].map((a) => (
                  <ellipse
                    key={a}
                    cx="0"
                    cy="-5"
                    rx="3.5"
                    ry="6"
                    fill={c as string}
                    transform={`rotate(${a})`}
                  />
                ))}
                <circle r="2.5" fill="#fbf5e6" />
              </g>
            ))}

            {/* lotus pond with a stone rim */}
            <ellipse
              cx={POND.x}
              cy={POND.y + 8}
              rx={POND.rx + 22}
              ry={POND.ry + 16}
              fill="#a89972"
            />
            <ellipse
              cx={POND.x}
              cy={POND.y + 2}
              rx={POND.rx + 20}
              ry={POND.ry + 12}
              fill="#d6c9a4"
              stroke="#8c7b57"
              strokeWidth="2"
            />
            {Array.from({ length: 22 }, (_, i) => (i / 22) * Math.PI * 2).map(
              (a) => (
                <ellipse
                  key={a}
                  cx={POND.x + Math.cos(a) * (POND.rx + 8)}
                  cy={POND.y + Math.sin(a) * (POND.ry + 4)}
                  rx="14"
                  ry="6"
                  fill="#bdb094"
                  stroke="#8c7b57"
                  strokeWidth="1"
                />
              ),
            )}
            <ellipse
              cx={POND.x}
              cy={POND.y}
              rx={POND.rx}
              ry={POND.ry}
              fill="url(#water)"
            />
            <path
              d={`M${POND.x - 140} ${POND.y - 30} q40 -10 80 0 M${POND.x + 60} ${POND.y + 40} q40 -8 76 0`}
              stroke="#fff"
              strokeOpacity=".4"
              fill="none"
              strokeLinecap="round"
              strokeWidth="2"
            />
            <g
              transform={`translate(${POND.x} ${POND.y}) scale(1 .36) translate(${-POND.x} ${-POND.y})`}
            >
              <Koi r={150} delay={0} color="#ec7a3c" />
              <Koi r={105} delay={-17} color="#f3b04a" />
            </g>
            {pads.map(([x, y, r, notch]) => (
              <g key={`${x}${y}`} className="lotus-bob">
                <ellipse
                  cx={x}
                  cy={y}
                  rx={r}
                  ry={r * 0.36}
                  fill="#4f8a4d"
                  stroke="#2f5a38"
                  strokeWidth="1.2"
                />
                <path
                  d={`M${x} ${y} L${x + r * 0.9} ${y - r * (notch ? 0.1 : 0.2)}`}
                  stroke="#8fb878"
                  strokeWidth="1"
                />
              </g>
            ))}
            {blooms.map(([x, y, c]) => (
              <Lotus key={`${x}${y}`} x={x} y={y} c={c} />
            ))}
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
              cx={POND.x}
              cy={POND.y}
              rx={POND.rx}
              ry={POND.ry}
              fill="transparent"
              style={{ cursor: "pointer" }}
              onPointerDown={drop}
            />

            {/* bell tower */}
            <g transform="translate(1040 0)">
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

            {/* falling bodhi leaves and butterflies */}
            {[
              [180, 0, 11],
              [520, 3, 14],
              [860, 6, 12],
              [1020, 2, 15],
              [340, 8, 13],
            ].map(([x, d, s]) => (
              <g key={x} transform={`translate(${x} 120)`}>
                <path
                  className="leaf-fall"
                  style={{
                    animationDuration: `${s}s`,
                    animationDelay: `${-d}s`,
                  }}
                  d="M0 0 C-7 -3 -8 -11 0 -17 C8 -11 7 -3 0 0Z"
                  fill="#8fb878"
                  stroke="#3f6a3a"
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
