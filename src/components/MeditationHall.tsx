"use client";
import { useState } from "react";
import Breathing from "./Breathing";
import { RoomSign, Vignette } from "./Scenery";
import TieuStage from "./TieuStage";
import type { Dictionary } from "@/i18n/dictionaries";

const sittings = [
  { key: "morning", x: 14, y: 30 },
  { key: "midday", x: 40, y: 10 },
  { key: "evening", x: 66, y: 30 },
] as const;

export default function MeditationHall({ t, you }: { t: Dictionary["zen"]; you: string }) {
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
        <Vignette art="thien-duong" className="moon-window mx-auto self-center" />

        <div className="mx-auto w-full max-w-md rounded-[3rem] bg-ivory/80 pb-6 shadow-lg backdrop-blur-sm">
          <Breathing t={t} onBreath={setBreath} />
        </div>

        <div className="relative mx-auto h-60 w-full max-w-xl self-end md:h-72">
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
