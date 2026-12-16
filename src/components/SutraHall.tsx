"use client";
import { useState } from "react";
import Reflections from "./Reflections";
import TieuStage from "./TieuStage";
import { useTemple } from "./TempleContext";
import { knockWood } from "@/lib/bell";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";

const bookColors = [
  "#8a5a34",
  "#c8664a",
  "#4f7d4a",
  "#d9a441",
  "#6b4426",
  "#a67c52",
  "#2f5a38",
];

export default function SutraHall({
  lang,
  t,
  reflect,
  you,
}: {
  lang: Locale;
  t: Dictionary["sutra"];
  reflect: Dictionary["reflect"];
  you: string;
}) {
  const { bow } = useTemple();
  const [step, setStep] = useState(0); // lines shown so far
  const [pulse, setPulse] = useState(0);
  const finished = step >= t.lines.length;

  function knock() {
    knockWood();
    setPulse((p) => p + 1);
    setStep((s) => (s >= t.lines.length ? 1 : s + 1));
  }

  return (
    <section
      id="kinh-duong"
      className="relative overflow-hidden bg-gradient-to-b from-[#2f1c0f] via-[#a67c52] to-cream pb-24 pt-20"
    >
      {/* the room: lattice window, bookshelf, hanging scroll */}
      <svg
        aria-hidden
        viewBox="0 0 1200 520"
        preserveAspectRatio="xMidYMin slice"
        className="absolute inset-x-0 top-0 h-[34rem] w-full opacity-95"
      >
        <rect width="1200" height="520" fill="#f3e4b8" opacity=".14" />
        <g transform="translate(470 70)">
          <rect
            width="260"
            height="230"
            rx="130"
            ry="130"
            fill="#fff6d8"
            stroke="#5a3820"
            strokeWidth="10"
          />
          {[1, 2, 3].map((i) => (
            <path
              key={i}
              d={`M${i * 65} 0 V230`}
              stroke="#5a3820"
              strokeWidth="5"
            />
          ))}
          {[1, 2, 3].map((i) => (
            <path
              key={i}
              d={`M0 ${i * 57} H260`}
              stroke="#5a3820"
              strokeWidth="5"
            />
          ))}
        </g>
        <g transform="translate(60 120)">
          <rect
            width="260"
            height="330"
            fill="#6b4426"
            stroke="#3a2212"
            strokeWidth="4"
          />
          {[0, 1, 2].map((r) => (
            <g key={r} transform={`translate(10 ${12 + r * 104})`}>
              <rect y="86" width="240" height="8" fill="#44291a" />
              {Array.from({ length: 11 }, (_, i) => (
                <rect
                  key={i}
                  x={i * 21.5}
                  y={90 - 62 - (i % 3) * 6}
                  width="18"
                  height={62 + (i % 3) * 6}
                  fill={bookColors[(i + r * 3) % bookColors.length]}
                  stroke="#3a2212"
                  strokeWidth="1"
                />
              ))}
            </g>
          ))}
        </g>
        <g transform="translate(900 110)">
          <line
            x1="70"
            y1="-30"
            x2="70"
            y2="0"
            stroke="#44291a"
            strokeWidth="3"
          />
          <rect
            x="10"
            y="0"
            width="120"
            height="260"
            fill="#fbf5e6"
            stroke="#8a5d12"
            strokeWidth="4"
          />
          <rect x="0" y="-8" width="140" height="12" rx="6" fill="#44291a" />
          <rect x="0" y="256" width="140" height="12" rx="6" fill="#44291a" />
          <circle
            cx="70"
            cy="130"
            r="38"
            fill="none"
            stroke="#4f7d4a"
            strokeWidth="5"
          />
          <circle cx="70" cy="130" r="22" fill="#4f7d4a" opacity=".25" />
          {Array.from({ length: 8 }, (_, i) => (
            <path
              key={i}
              d={`M70 130 L${70 + Math.cos((i * Math.PI) / 4) * 46} ${130 + Math.sin((i * Math.PI) / 4) * 46}`}
              stroke="#4f7d4a"
              strokeWidth="3"
            />
          ))}
        </g>
      </svg>
      <div
        aria-hidden
        className="light-shaft absolute left-1/2 top-16 h-[28rem] w-[26rem] -translate-x-[40%]"
      />

      <div className="relative mx-auto max-w-3xl px-5 text-center">
        <span className="plaque">{t.title}</span>
        <p className="mx-auto mt-8 max-w-xl text-pretty text-cream">{t.body}</p>

        <div className="paper mx-auto mt-24 max-w-xl text-center">
          <ol
            aria-live="polite"
            className="font-display min-h-56 space-y-3 text-xl leading-relaxed md:text-2xl"
          >
            {t.lines.slice(0, step).map((line, i) => (
              <li
                key={line}
                className={i === step - 1 ? "text-wood-dark" : "text-wood/60"}
              >
                {line}
              </li>
            ))}
            {step === 0 && <li className="text-wood/60">{t.moHint}</li>}
            {finished && (
              <li className="pt-3 text-base italic text-leaf-dark">{t.done}</li>
            )}
          </ol>
        </div>

        <div className="relative mx-auto mt-6 h-64 max-w-xl md:h-72">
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
            <ellipse
              cx="40"
              cy="34"
              rx="30"
              ry="22"
              fill="#b5651d"
              stroke="#44291a"
              strokeWidth="3"
            />
            <path
              d="M16 36 q24 8 48 0"
              fill="none"
              stroke="#44291a"
              strokeWidth="3"
              strokeLinecap="round"
            />
            <circle
              cx="40"
              cy="14"
              r="5"
              fill="#d9a441"
              stroke="#44291a"
              strokeWidth="2"
            />
          </svg>
          {step === 0 ? t.start : finished ? t.again : t.mo}
        </button>

        <div className="mx-auto mt-16 max-w-2xl">
          <h3 className="heading text-3xl md:text-4xl">{reflect.title}</h3>
          <p className="lede mb-10">{reflect.body}</p>
          <div className="paper">
            <Reflections locale={lang} t={reflect} />
          </div>
        </div>
      </div>
    </section>
  );
}
