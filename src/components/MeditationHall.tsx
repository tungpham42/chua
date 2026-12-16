"use client";
import { useState } from "react";
import Breathing from "./Breathing";
import TieuStage from "./TieuStage";
import type { Dictionary } from "@/i18n/dictionaries";

const sittings = [
  { key: "morning", x: 14, y: 30 },
  { key: "midday", x: 40, y: 10 },
  { key: "evening", x: 66, y: 30 },
] as const;

export default function MeditationHall({
  t,
  you,
}: {
  t: Dictionary["zen"];
  you: string;
}) {
  const [breath, setBreath] = useState<number | null>(null);
  return (
    <section
      id="thien-duong"
      className="relative overflow-hidden bg-gradient-to-b from-cream via-[#f1e6c2] to-[#e4d3a0] pb-20 pt-20"
    >
      {/* an empty hall: round window, light on the floor, rows of cushions */}
      <svg
        aria-hidden
        viewBox="0 0 1200 700"
        preserveAspectRatio="xMidYMax slice"
        className="absolute inset-0 size-full"
      >
        <rect y="0" width="1200" height="430" fill="#f7edcc" />
        <path d="M0 430 H1200 V700 H0Z" fill="#b98a58" />
        {Array.from({ length: 9 }, (_, i) => (
          <path
            key={i}
            d={`M${600 + (i - 4) * 40} 430 L${600 + (i - 4) * 190} 700`}
            stroke="#8a5d34"
            strokeOpacity=".6"
            strokeWidth="2"
          />
        ))}
        {[470, 520, 585, 665].map((y) => (
          <path
            key={y}
            d={`M0 ${y} H1200`}
            stroke="#8a5d34"
            strokeOpacity=".5"
            strokeWidth="2"
          />
        ))}
        <circle
          cx="600"
          cy="220"
          r="130"
          fill="#fff8e0"
          stroke="#6b4426"
          strokeWidth="12"
        />
        <path
          d="M600 90 V350 M470 220 H730 M508 128 L692 312 M692 128 L508 312"
          stroke="#6b4426"
          strokeWidth="6"
        />
        <path d="M470 430 H730 L930 700 H270Z" fill="#fff3c0" opacity=".45" />
        {[0, 1, 2].map((r) =>
          [-2, -1, 1, 2].map((c) => (
            <ellipse
              key={`${r}${c}`}
              cx={600 + c * (150 + r * 70)}
              cy={480 + r * 85}
              rx={34 + r * 14}
              ry={11 + r * 5}
              fill="#e6cf8f"
              stroke="#8a5d12"
              strokeWidth="2"
            />
          )),
        )}
        {/* wooden posts */}
        {[90, 1110].map((x) => (
          <rect
            key={x}
            x={x - 22}
            y="0"
            width="44"
            height="470"
            fill="#6b4426"
          />
        ))}
      </svg>

      <div className="relative mx-auto max-w-3xl px-5 text-center">
        <span className="plaque">{t.title}</span>

        <div className="mx-auto mt-6 max-w-md rounded-[3rem] bg-ivory/85 pb-6 shadow-[0_10px_30px_-12px_rgb(68_41_26_/_0.35)] backdrop-blur-sm">
          <Breathing t={t} onBreath={setBreath} />
        </div>

        <div className="relative mx-auto -mt-2 h-60 max-w-xl md:h-72">
          <TieuStage
            label={t.scene}
            className="absolute inset-0"
            camera={{ y: 1.8, z: 7.5, look: 0.9 }}
            breath={breath}
            tieus={[
              { pose: "sit", x: -0.6, z: 0 },
              { pose: "sit", x: 0.6, z: 0, you: true, name: you },
            ]}
          />
        </div>

        <div className="paper mx-auto mt-10 max-w-2xl text-center">
          <h3 className="font-display text-3xl">{t.schedule}</h3>
          <p className="mx-auto mt-2 max-w-md text-wood">{t.scheduleBody}</p>
          <ul className="mx-auto mt-6 grid max-w-xl grid-cols-3 gap-4">
            {sittings.map((s) => (
              <li key={s.key} className="flex flex-col items-center gap-2">
                <svg viewBox="0 0 80 46" aria-hidden className="w-24 md:w-28">
                  <path
                    d="M8 40 Q40 -18 72 40"
                    fill="none"
                    stroke="#4f7d4a"
                    strokeOpacity=".6"
                    strokeDasharray="1 4"
                    strokeLinecap="round"
                  />
                  <circle
                    cx={s.x}
                    cy={s.y}
                    r="11"
                    fill="#d9a441"
                    opacity=".25"
                  />
                  <circle cx={s.x} cy={s.y} r="5" fill="#d9a441" />
                  <line
                    x1="2"
                    x2="78"
                    y1="41"
                    y2="41"
                    stroke="#7a5230"
                    strokeOpacity=".5"
                  />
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
