"use client";
import { memo, useState } from "react";
import Breathing from "./Breathing";
import { useFloorPopulated } from "./CourtyardProvider";
import RoomControls from "./RoomControls";
import RoomIncense from "./RoomIncense";
import RoomStage from "./RoomStage";
import { RoomSign } from "./Scenery";
import type { Dictionary } from "@/i18n/dictionaries";
import "./meditation-warm.css";

/** The painting's own size, so a light's x, y and radius can be turned into percentages of it. */
const ART_W = 1086;
const ART_H = 1448;

/** Lights in the painting that breathe: [x, y, radius, opacity], in the painting's own 1086 x 1448 units. */
const GLOWS = [
  [545, 600, 200, 0.7], // the halo behind the Buddha
  [115, 190, 100, 0.85], // the lanterns hanging from the beams
  [975, 190, 100, 0.85],
  [240, 415, 60, 0.85], // the lanterns on the inner pillars
  [850, 415, 60, 0.85],
  [428, 700, 46, 0.85], // the lanterns either side of the altar
  [662, 700, 46, 0.85],
  [545, 783, 40, 0.85], // the lamp at the foot of the altar
  [60, 775, 64, 0.85], // the stone lanterns
  [1030, 775, 64, 0.85],
] as const;

/**
 * Fireflies drifting through the hall: [left %, top %, size px, duration s, delay s]. Fixed values so server and client render the same.
 * Only the first FIREFLIES_LITE are shown on phones (the CSS hides the rest), so the order matters.
 */
const FIREFLIES = [
  [8, 72, 5, 14, 0],
  [18, 38, 4, 18, -4],
  [27, 84, 6, 16, -9],
  [36, 52, 4, 20, -2],
  [47, 90, 5, 15, -7],
  [58, 30, 4, 19, -11],
  [66, 76, 6, 17, -5],
  [74, 46, 5, 21, -13],
  [83, 88, 4, 16, -8],
  [91, 58, 6, 18, -3],
  [13, 20, 4, 22, -15],
  [95, 24, 5, 19, -6],
] as const;

/** How many fireflies a phone keeps. The rest are hidden by .zen-firefly--extra, which also stops their animation. */
const FIREFLIES_LITE = 6;

/**
 * The camera for the novices on the painting's wooden floor: low and nearly level, like the painter's own
 * eye, so that the novices are drawn in the same perspective as the cushions they walk between.
 * Where that floor lies on the painting is set in meditation-warm.css (.zen-walk__stage).
 */
const HALL_CAMERA = { y: 2.2, z: 7.5, look: 0.3 };

/**
 * The scenery and the painting never change, but the hall re-renders at every phase of the breath
 * (the breath level is state here). Memoising them keeps a phone from diffing hundreds of
 * nodes while it is busy running the breathing animation.
 */
const HallScenery = memo(function HallScenery() {
  return (
    <>
      {/* a warm dusk behind everything: sky, low sun, misty hills and drifting fireflies */}
      <div aria-hidden className="zen-ambience">
        <div className="zen-sun" />
        {FIREFLIES.map(([l, tp, size, dur, delay], i) => (
          <span
            key={`${l}-${tp}`}
            className={
              i < FIREFLIES_LITE ? "zen-firefly" : "zen-firefly zen-firefly--extra"
            }
            style={{
              left: `${l}%`,
              top: `${tp}%`,
              width: size,
              height: size,
              animationDuration: `${dur}s`,
              animationDelay: `${delay}s`,
            }}
          />
        ))}
      </div>
      {/* misty mountains (still, so there is nothing for a phone to repaint) */}
      <svg
        aria-hidden
        viewBox="0 0 1200 400"
        preserveAspectRatio="none"
        className="zen-hills pointer-events-none absolute inset-x-0 top-40 h-96 w-full"
      >
        <defs>
          <linearGradient id="zen-hill-far" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#e8b9a2" />
            <stop offset="1" stopColor="#c9c3a8" />
          </linearGradient>
          <linearGradient id="zen-hill-near" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#9db99f" />
            <stop offset="1" stopColor="#7fa08a" />
          </linearGradient>
        </defs>
        <path
          d="M0 260 L220 90 L400 230 L640 60 L900 240 L1040 150 L1200 250 V400 H0Z"
          fill="url(#zen-hill-far)"
          opacity=".6"
        />
        <path
          d="M0 320 L180 210 L420 310 L700 180 L960 320 L1200 230 V400 H0Z"
          fill="url(#zen-hill-near)"
          opacity=".6"
        />
      </svg>
    </>
  );
});

const Painting = memo(function Painting({ art, scene }: { art: string; scene: string }) {
  // the painting of the hall, with its lanterns glowing
  return (
    <figure className="zen-painting zen-frame">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={art}
        alt={scene}
        width={1086}
        height={1448}
        decoding="async"
        className="block h-auto w-full"
      />
      {/* Plain elements, not SVG circles: phones animate the opacity of an element on the GPU,
          but not of a shape inside an SVG that is also being blended, which stutters or sits still. */}
      <div aria-hidden className="zen-glows">
        {GLOWS.map(([x, y, r, o], i) => (
          <span
            key={`${x}-${y}`}
            className="zen-glow glow-pulse"
            style={{
              left: `${(x / ART_W) * 100}%`,
              top: `${(y / ART_H) * 100}%`,
              width: `${((r * 2) / ART_W) * 100}%`,
              opacity: o,
              animationDelay: `${-i * 0.7}s`,
            }}
          />
        ))}
      </div>
    </figure>
  );
});

/**
 * The visitors in the hall are the real ones, guests included: they sit, or stand up and walk about, and those
 * who sit breathe along with the guide (breath: its chest rise, 0 to 1). They are drawn over the painting's
 * wooden floor, between the altar and the lotus bowl, not on a floor panel of their own. The layer never takes
 * clicks itself: RoomStage reads them from the window, and only a click on the floor band walks our novice.
 */
function HallFloor({
  label,
  you,
  breath,
}: {
  label: string;
  you: string;
  breath: number | null;
}) {
  const populated = useFloorPopulated();
  if (!populated) return null;
  return (
    <div className="zen-walk">
      <div className="zen-walk__stage">
        <RoomStage
          room="zen"
          label={label}
          className="absolute inset-0"
          camera={HALL_CAMERA}
          you={you}
          breath={breath}
        />
      </div>
    </div>
  );
}

export default function MeditationHall({
  t,
  courtyard,
  incense,
}: {
  t: Dictionary["zen"];
  courtyard: Dictionary["courtyard"];
  incense: Dictionary["memorial"];
}) {
  const [breath, setBreath] = useState<number | null>(null);
  return (
    <section className="room room-zen">
      <HallScenery />
      <RoomSign title={t.title} body={t.body} />

      <div className="corner corner--zen zen-layout text-center">
        <div className="zen-scene">
          <Painting art={t.art} scene={t.scene} />
          <HallFloor label={t.floor} you={courtyard.you} breath={breath} />
        </div>

        <div className="zen-side zen-stack">
          <div className="zen-card mx-auto w-full max-w-md pb-6">
            <Breathing t={t} onBreath={setBreath} />
          </div>
          <RoomIncense t={incense} />
          {/* Join, and stand up or sit down again. */}
          <div className="text-wood-dark">
            <RoomControls t={courtyard} withJoin />
          </div>
        </div>
      </div>
    </section>
  );
}
