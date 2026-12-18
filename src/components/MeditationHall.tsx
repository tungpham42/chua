"use client";
import { useState } from "react";
import Breathing from "./Breathing";
import RoomFloor from "./RoomFloor";
import { RoomSign } from "./Scenery";
import type { Dictionary } from "@/i18n/dictionaries";
import "./meditation-warm.css";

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

/** Fireflies drifting through the hall: [left %, top %, size px, duration s, delay s]. Fixed values so server and client render the same. */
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

export default function MeditationHall({
  t,
  courtyard,
}: {
  t: Dictionary["zen"];
  courtyard: Dictionary["courtyard"];
}) {
  const [breath, setBreath] = useState<number | null>(null);
  return (
    <section className="room room-zen">
      {/* a warm dusk behind everything: sky, low sun, misty hills and drifting fireflies */}
      <div aria-hidden className="zen-ambience">
        <div className="zen-sun" />
        {FIREFLIES.map(([l, tp, size, dur, delay]) => (
          <span
            key={`${l}-${tp}`}
            className="zen-firefly"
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
      {/* misty mountains */}
      <svg
        aria-hidden
        viewBox="0 0 1200 400"
        preserveAspectRatio="none"
        className="zen-hills absolute inset-x-0 top-40 h-96 w-full"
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
      <RoomSign title={t.title} body={t.body} />

      <div className="corner corner--zen zen-layout text-center">
        {/* the painting of the hall, with its lanterns glowing */}
        <figure className="zen-painting zen-frame">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={t.art}
            alt={t.scene}
            width={1086}
            height={1448}
            decoding="async"
            className="block h-auto w-full"
          />
          <svg
            aria-hidden
            viewBox="0 0 1086 1448"
            className="pointer-events-none absolute inset-0 size-full mix-blend-screen"
          >
            <defs>
              <radialGradient id="zen-glow">
                <stop offset="0" stopColor="#fff3bd" stopOpacity=".85" />
                <stop offset=".35" stopColor="#ffd97a" stopOpacity=".4" />
                <stop offset="1" stopColor="#ffd97a" stopOpacity="0" />
              </radialGradient>
            </defs>
            {GLOWS.map(([x, y, r, o], i) => (
              <circle
                key={`${x}-${y}`}
                cx={x}
                cy={y}
                r={r}
                opacity={o}
                fill="url(#zen-glow)"
                className="glow-pulse"
                style={{ animationDelay: `${-i * 0.7}s` }}
              />
            ))}
          </svg>
        </figure>

        <div className="zen-side zen-stack">
          <div className="zen-card mx-auto w-full max-w-md pb-6">
            <Breathing t={t} onBreath={setBreath} />
          </div>
        </div>
      </div>

      {/* The visitors in the hall are the real ones, guests included: they sit on a cushion, or stand up and
          walk about, and those who sit breathe along with the guide above. It is a direct child of the room,
          like in the Three Jewels, so the floor gets the same full width instead of the narrow controls column. */}
      <RoomFloor
        room="zen"
        label={t.floor}
        courtyard={courtyard}
        breath={breath}
      />
    </section>
  );
}
