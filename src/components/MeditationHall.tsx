"use client";
import { useState } from "react";
import Breathing from "./Breathing";
import RoomFloor from "./RoomFloor";
import { RoomSign } from "./Scenery";
import type { Dictionary } from "@/i18n/dictionaries";

const sittings = [
  { key: "morning", x: 14, y: 30 },
  { key: "midday", x: 40, y: 10 },
  { key: "evening", x: 66, y: 30 },
] as const;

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
      {/* misty mountains */}
      <svg aria-hidden viewBox="0 0 1200 400" preserveAspectRatio="none" className="absolute inset-x-0 top-40 h-96 w-full">
        <path d="M0 260 L220 90 L400 230 L640 60 L900 240 L1040 150 L1200 250 V400 H0Z" fill="#b7cbbd" opacity=".6" />
        <path d="M0 320 L180 210 L420 310 L700 180 L960 320 L1200 230 V400 H0Z" fill="#94b3a0" opacity=".55" />
      </svg>
      <RoomSign title={t.title} body={t.body} />

      <div className="corner corner--zen text-center">
        {/* the painting of the hall, with its lanterns glowing */}
        <figure className="zen-painting">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/art/thien-duong-hall.webp" alt={t.scene} width={1086} height={1448} decoding="async" className="block h-auto w-full" />
          <svg aria-hidden viewBox="0 0 1086 1448" className="pointer-events-none absolute inset-0 size-full mix-blend-screen">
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

        <div className="mx-auto w-full max-w-md rounded-[3rem] bg-ivory/80 pb-6 shadow-lg backdrop-blur-sm">
          <Breathing t={t} onBreath={setBreath} />
        </div>

        {/* The visitors in the hall are the real ones, guests included: they sit on a cushion, or stand up and
            walk about, and those who sit breathe along with the guide above. */}
        <RoomFloor room="zen" label={t.floor} courtyard={courtyard} breath={breath} />

        <div className="mx-auto w-full max-w-2xl">
          <h2 className="font-display text-3xl">{t.schedule}</h2>
          <p className="mx-auto mt-2 max-w-md text-wood-dark/80">{t.scheduleBody}</p>
          <ul className="mt-6 grid grid-cols-3 gap-2 sm:gap-3">
            {sittings.map((s) => (
              <li key={s.key} className="flex flex-col items-center gap-2 rounded-t-full border border-leaf/40 bg-ivory/85 px-2 pb-4 pt-8">
                <svg viewBox="0 0 80 46" aria-hidden className="w-20 md:w-28">
                  <path d="M8 40 Q40 -18 72 40" fill="none" stroke="#4f7d4a" strokeOpacity=".6" strokeDasharray="1 4" strokeLinecap="round" />
                  <circle cx={s.x} cy={s.y} r="11" fill="#d9a441" opacity=".25" />
                  <circle cx={s.x} cy={s.y} r="5" fill="#d9a441" />
                  <line x1="2" x2="78" y1="41" y2="41" stroke="#7a5230" strokeOpacity=".5" />
                </svg>
                <span className="font-display text-lg">{t[s.key]}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
