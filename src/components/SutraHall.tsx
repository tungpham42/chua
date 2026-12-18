"use client";
import { useState } from "react";
import RoomFloor from "./RoomFloor";
import { RoomSign } from "./Scenery";
import { useTemple } from "./TempleContext";
import { knockWoodFish } from "@/lib/woodfish";
import type { Dictionary } from "@/i18n/dictionaries";

/** Lights in the painting that breathe: [x, y, radius, opacity], in the painting's own 675 x 456 units. */
const GLOWS = [
  [317, 250, 120, 0.7], // the halo behind the Buddha
  [40, 180, 46, 0.85], // the big lantern on the left pillar
  [567, 235, 34, 0.85], // the lanterns on the right
  [645, 225, 34, 0.85],
  [322, 300, 30, 0.85], // the lamp on the altar
  [272, 305, 22, 0.75],
  [322, 186, 18, 0.7], // the lamp hanging under the sign
  [8, 385, 32, 0.85], // the stone lantern
] as const;

export default function SutraHall({
  t,
  courtyard,
}: {
  t: Dictionary["sutra"];
  courtyard: Dictionary["courtyard"];
}) {
  const { bow } = useTemple();
  const [step, setStep] = useState(0); // lines shown so far
  const finished = step >= t.lines.length;

  function knock() {
    knockWoodFish();
    setStep((s) => (s >= t.lines.length ? 1 : s + 1));
  }

  return (
    <section className="room room-sutra">
      <RoomSign title={t.title} body={t.body} />

      <div className="corner corner--sutra text-center">
        {/* the reader's desk: a painting of the hall, with its lanterns glowing, and the wooden fish */}
        <div className="tile">
          <figure className="sutra-frame mx-auto max-w-xl">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={t.art}
              alt={t.scene}
              width={675}
              height={456}
              decoding="async"
              className="block h-auto w-full"
            />
            <svg
              aria-hidden
              viewBox="0 0 675 456"
              className="pointer-events-none absolute inset-0 size-full mix-blend-screen"
            >
              <defs>
                <radialGradient id="sutra-glow">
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
                  fill="url(#sutra-glow)"
                  className="glow-pulse"
                  style={{ animationDelay: `${-i * 0.7}s` }}
                />
              ))}
            </svg>
          </figure>
          <button
            type="button"
            onClick={() => {
              knock();
              bow();
            }}
            aria-label={t.mo}
            className="mo-tap btn-primary mt-4 inline-flex items-center gap-3 !px-6"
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
        <div className="tile scroll">
          <ol aria-live="polite" className="font-display min-h-40 space-y-3 md:min-h-72 text-xl leading-relaxed md:text-2xl">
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

      {/* The visitors in the hall are the real ones, guests included, as in the Three Jewels: they sit, or stand
          up and walk about. It is a direct child of the room, so the floor gets the full width. */}
      <RoomFloor room="sutra" label={t.floor} courtyard={courtyard} />
    </section>
  );
}
