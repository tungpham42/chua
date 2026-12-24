"use client";
import { useState } from "react";
import RoomFloor from "./RoomFloor";
import RoomIncense from "./RoomIncense";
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

/** Specks of dust in the light: [left %, seconds to rise, size px]. */
const MOTES = [
  [8, 15, 3], [17, 19, 2], [26, 13, 4], [35, 21, 2], [44, 16, 3], [53, 18, 2],
  [62, 14, 4], [71, 20, 3], [80, 17, 2], [88, 15, 3], [94, 22, 2], [49, 24, 3],
] as const;

export default function SutraHall({
  t,
  courtyard,
  incense,
}: {
  t: Dictionary["sutra"];
  courtyard: Dictionary["courtyard"];
  incense: Dictionary["memorial"];
}) {
  const { bow } = useTemple();
  const [step, setStep] = useState(0); // lines shown so far
  const [knocks, setKnocks] = useState(0); // restarts the flash and ripple on every knock
  const finished = step >= t.lines.length;

  function knock() {
    knockWoodFish();
    setKnocks((k) => k + 1);
    setStep((s) => (s >= t.lines.length ? 1 : s + 1));
  }

  return (
    <section className="room room-sutra">
      <RoomSign title={t.title} body={t.body} />

      <div className="corner corner--sutra text-center">
        {/* the reader's desk: a big painting of the hall, lanterns glowing, light and dust drifting through it */}
        <div className="tile sutra-stage">
          <figure className="sutra-frame">
            <div className="sutra-art">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={t.art}
                alt={t.scene}
                width={675}
                height={456}
                decoding="async"
                fetchPriority="high"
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
            </div>
            <span aria-hidden className="sutra-shaft sutra-shaft--a" />
            <span aria-hidden className="sutra-shaft sutra-shaft--b" />
            <span aria-hidden className="sutra-motes">
              {MOTES.map(([x, d, s], i) => (
                <i key={i} style={{ "--x": `${x}%`, "--d": `${d}s`, "--s": `${s}px`, animationDelay: `${-i * 1.7}s` } as React.CSSProperties} />
              ))}
            </span>
            {knocks > 0 && <span key={knocks} aria-hidden className="sutra-flash" />}
            <span aria-hidden className="sutra-corner sutra-corner--tl" />
            <span aria-hidden className="sutra-corner sutra-corner--tr" />
            <span aria-hidden className="sutra-corner sutra-corner--bl" />
            <span aria-hidden className="sutra-corner sutra-corner--br" />
          </figure>
          <button
            type="button"
            onClick={() => {
              knock();
              bow();
            }}
            aria-label={t.mo}
            data-idle={step === 0 ? "" : undefined}
            className="mo-tap btn-primary sutra-knock inline-flex items-center gap-3 !px-7 !py-3.5 text-lg"
          >
            {knocks > 0 && <span key={knocks} aria-hidden className="sutra-ripple" />}
            <svg viewBox="0 0 80 60" aria-hidden className="w-10">
              <ellipse cx="40" cy="34" rx="30" ry="22" fill="#b5651d" stroke="#44291a" strokeWidth="3" />
              <path d="M16 36 q24 8 48 0" fill="none" stroke="#44291a" strokeWidth="3" strokeLinecap="round" />
              <circle cx="40" cy="14" r="5" fill="#d9a441" stroke="#44291a" strokeWidth="2" />
            </svg>
            {step === 0 ? t.start : finished ? t.again : t.mo}
          </button>
        </div>

        {/* an unrolled scroll between two wooden rollers */}
        <div className="tile scroll">
          <ol aria-live="polite" className="font-display min-h-40 space-y-3 text-xl leading-relaxed md:min-h-56 md:text-3xl">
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

      <div className="relative mx-auto mt-8 max-w-2xl px-4 text-center">
        <RoomIncense t={incense} />
      </div>

      {/* The visitors in the hall are the real ones, guests included, as in the Three Jewels: they sit, or stand
          up and walk about. It is a direct child of the room, so the floor gets the full width. */}
      <RoomFloor room="sutra" label={t.floor} courtyard={courtyard} />
    </section>
  );
}
