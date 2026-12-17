"use client";
import { useState } from "react";
import { RoomSign, Vignette } from "./Scenery";
import TieuStage from "./TieuStage";
import { useTemple } from "./TempleContext";
import { knockWoodFish } from "@/lib/woodfish";
import type { Dictionary } from "@/i18n/dictionaries";

export default function SutraHall({ t, you }: { t: Dictionary["sutra"]; you: string }) {
  const { bow } = useTemple();
  const [step, setStep] = useState(0); // lines shown so far
  const [pulse, setPulse] = useState(0);
  const finished = step >= t.lines.length;

  function knock() {
    knockWoodFish();
    setPulse((p) => p + 1);
    setStep((s) => (s >= t.lines.length ? 1 : s + 1));
  }

  return (
    <section className="room room-sutra">
      <RoomSign title={t.title} body={t.body} />

      <div className="relative mx-auto grid max-w-6xl gap-8 px-4 text-center lg:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)] lg:items-start">
        {/* the reader's desk: a view of the hall, the chanting novice and the wooden fish */}
        <div>
          <Vignette art="kinh-duong" className="mx-auto max-w-md" />
          <div className="relative mx-auto mt-2 h-60 max-w-xl md:h-72">
            <TieuStage
              label={t.scene}
              className="absolute inset-0"
              camera={{ y: 1.8, z: 7.5, look: 0.9 }}
              pulse={pulse}
              tieus={[
                { pose: "chant", x: -0.55, z: 0 },
                { pose: "greet", x: 0.8, z: 0.2, you: true, name: you },
              ]}
            />
          </div>
          <button
            type="button"
            onClick={() => {
              knock();
              bow();
            }}
            aria-label={t.mo}
            className="mo-tap btn-primary mt-2 inline-flex items-center gap-3 !px-6"
          >
            <svg viewBox="0 0 80 60" aria-hidden className="w-9">
              <ellipse cx="40" cy="34" rx="30" ry="22" fill="#b5651d" stroke="#44291a" strokeWidth="3" />
              <path d="M16 36 q24 8 48 0" fill="none" stroke="#44291a" strokeWidth="3" strokeLinecap="round" />
              <circle cx="40" cy="14" r="5" fill="#d9a441" stroke="#44291a" strokeWidth="2" />
            </svg>
            {step === 0 ? t.start : finished ? t.again : t.mo}
          </button>
        </div>

        {/* an unrolled scroll between two wooden rollers */}
        <div className="scroll">
          <ol aria-live="polite" className="font-display min-h-72 space-y-3 text-xl leading-relaxed md:text-2xl">
            {t.lines.slice(0, step).map((line, i) => (
              <li key={line} className={i === step - 1 ? "text-wood-dark" : "text-wood/65"}>
                {line}
              </li>
            ))}
            {step === 0 && <li className="text-wood/65">{t.moHint}</li>}
            {finished && <li className="pt-3 text-base italic text-leaf-dark">{t.done}</li>}
          </ol>
        </div>
      </div>
    </section>
  );
}
