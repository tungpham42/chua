"use client";
import { useState } from "react";
import BuddhaStatue from "./BuddhaStatue";
import HallSeats from "./HallSeats";
import TieuStage from "./TieuStage";
import { useTemple } from "./TempleContext";
import { ringBell } from "@/lib/bell";
import type { Deity } from "@/lib/deities";
import type { Dictionary } from "@/i18n/dictionaries";

// Centre statue first in the middle: Thích Ca flanked by A Di Đà and Quan Âm.
const arrangement: Deity[] = ["a-di-da", "thich-ca", "quan-am"];
const BEADS = 108;

function Candle() {
  return (
    <svg viewBox="0 0 30 90" aria-hidden className="h-16 md:h-24">
      <defs>
        <radialGradient id="cf">
          <stop offset="0" stopColor="#fff6c8" />
          <stop offset="1" stopColor="#f0a030" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx="15" cy="16" r="15" fill="url(#cf)" className="glow-pulse" />
      <rect
        x="8"
        y="30"
        width="14"
        height="52"
        rx="3"
        fill="#c8402f"
        stroke="#7a1f1c"
      />
      <path
        className="flame"
        d="M15 6 C22 16 21 26 15 30 C9 26 8 16 15 6Z"
        fill="#ffd66a"
        stroke="#f08a2a"
        strokeWidth="1"
      />
      <rect
        x="4"
        y="80"
        width="22"
        height="8"
        rx="2"
        fill="#d9a441"
        stroke="#8a5d12"
      />
    </svg>
  );
}

function Beads({ n, label }: { n: number; label: string }) {
  return (
    <svg
      viewBox="0 0 200 200"
      role="img"
      aria-label={`${label}: ${n} / ${BEADS}`}
      className="mx-auto size-40 md:size-48"
    >
      {Array.from({ length: BEADS }, (_, i) => {
        const a = (i / BEADS) * Math.PI * 2 - Math.PI / 2;
        return (
          <circle
            key={i}
            cx={100 + Math.cos(a) * 86}
            cy={100 + Math.sin(a) * 86}
            r={i === 0 ? 5 : 3.3}
            fill={i < n ? "#d9a441" : "#c9a97c"}
            stroke={i < n ? "#8a5d12" : "#a67c52"}
            strokeWidth=".8"
          />
        );
      })}
      <path d="M100 187 v12" stroke="#7a5230" strokeWidth="2" />
      <ellipse cx="100" cy="206" rx="4" ry="6" fill="#4f7d4a" />
    </svg>
  );
}

function JewelMark({ kind }: { kind: "buddha" | "dharma" | "sangha" }) {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true" className="size-10">
      {kind === "buddha" && (
        <>
          <path d="M24 8c6 5 7 12 0 18C17 20 18 13 24 8Z" />
          <path d="M9 19c7-1 12 2 15 8-8 2-13-1-15-8ZM39 19c-7-1-12 2-15 8 8 2 13-1 15-8Z" />
          <path d="M12 33h24M17 38h14" />
        </>
      )}
      {kind === "dharma" && (
        <>
          <path d="M7 12c7-2 13-1 17 3 4-4 10-5 17-3v24c-7-2-13-1-17 3-4-4-10-5-17-3V12Z" />
          <path d="M24 15v24M12 19h7M29 19h7M12 25h7M29 25h7" />
        </>
      )}
      {kind === "sangha" && (
        <>
          <circle cx="24" cy="13" r="5" />
          <circle cx="11" cy="20" r="4" />
          <circle cx="37" cy="20" r="4" />
          <path d="M13 39c0-9 4-14 11-14s11 5 11 14M3 38c0-7 3-11 8-11 2 0 4 1 5 2M45 38c0-7-3-11-8-11-2 0-4 1-5 2" />
        </>
      )}
    </svg>
  );
}

export default function MainHall({
  t,
  courtyard,
}: {
  t: Dictionary["hall"];
  courtyard: Dictionary["courtyard"];
}) {
  const { deity, setDeity, bow, bows } = useTemple();
  const [counts, setCounts] = useState<Partial<Record<Deity, number>>>({});
  const count = counts[deity] ?? 0;
  const current = t.deities[deity];

  function recite() {
    const next = count >= BEADS ? 1 : count + 1;
    // A bell marks the end of each round of the beads.
    if (next === BEADS) ringBell(261);
    setCounts((c) => ({ ...c, [deity]: next }));
  }

  return (
    <section
      id="chanh-dien"
      className="relative overflow-hidden bg-gradient-to-b from-[#f1e3c4] via-[#fff9ec] to-[#efe0bd] pb-16 pt-24 text-wood-dark"
    >
      {/* timber columns and a warm glow behind the altar */}
      {["left-0", "right-0"].map((side) => (
        <div
          key={side}
          aria-hidden
          className={`wood-grain absolute inset-y-0 ${side} w-5 border-x border-black/30 md:w-14`}
        >
          <div className="absolute inset-x-0 bottom-0 h-8 bg-[#cbbd9b]/80" />
        </div>
      ))}
      <div
        aria-hidden
        className="absolute left-1/2 top-24 size-[44rem] -translate-x-1/2 rounded-full bg-[radial-gradient(circle,#f3c76044,transparent_65%)]"
      />

      <div className="relative mx-auto max-w-4xl px-8 text-center">
        <span className="plaque text-3xl md:text-4xl">{t.plaque}</span>
        <h2 className="heading mt-10">{t.title}</h2>
        <p className="mx-auto mt-4 max-w-xl text-pretty text-[#76583a]">
          {t.body}
        </p>

        <div
          role="group"
          aria-label={t.choose}
          className="relative mx-auto mt-10 flex max-w-3xl items-end justify-center gap-2 md:gap-6"
        >
          <div
            className="absolute inset-x-0 -bottom-1 mx-auto h-[55%] rounded-t-[3rem] border-x border-t border-gold/40 bg-gradient-to-b from-gold/10 to-transparent"
            aria-hidden
          />
          <div
            aria-hidden
            className="absolute -left-2 bottom-2 hidden md:block"
          >
            <Candle />
          </div>
          <div
            aria-hidden
            className="absolute -right-2 bottom-2 hidden md:block"
          >
            <Candle />
          </div>
          {arrangement.map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => {
                setDeity(d);
                bow();
              }}
              aria-pressed={d === deity}
              aria-label={t.deities[d].name}
              className={`relative cursor-pointer rounded-t-full px-1 pt-3 transition-transform ${d === "thich-ca" ? "w-[40%]" : "w-[29%]"} ${d === deity ? "-translate-y-2" : "opacity-80 hover:opacity-100"}`}
            >
              {d === deity && (
                <span
                  aria-hidden
                  className="absolute inset-x-4 bottom-0 top-6 rounded-t-full bg-gold/15 ring-1 ring-gold/70"
                />
              )}
              <BuddhaStatue deity={d} className="relative mx-auto w-full" />
            </button>
          ))}
        </div>

        {/* the altar table: yellow cloth over carved wood */}
        <div className="mx-auto max-w-3xl">
          <div
            className="h-5 rounded-t-md border-2 border-gold-dark bg-gradient-to-b from-cream to-cream-deep"
            aria-hidden
          />
          <div
            aria-hidden
            className="wood-grain h-14 rounded-b-md border-x-2 border-b-2 border-[#3a2212]"
            style={{
              backgroundImage:
                "radial-gradient(circle at 50% 50%, #d9a44155 0 6px, transparent 7px), repeating-linear-gradient(90deg, rgb(255 255 255 / .05) 0 2px, transparent 2px 9px), linear-gradient(#8b5e3a,#6b4426)",
              backgroundSize: "36px 36px, auto, auto",
            }}
          />
        </div>

        <div className="relative mx-auto mt-2 h-56 max-w-3xl md:h-72">
          <TieuStage
            label={t.scene}
            className="absolute inset-0"
            camera={{ y: 1.6, z: 7.5, look: 1.0 }}
            tieus={[
              { pose: "greet", x: -0.7, z: 0.2 },
              { pose: "greet", x: 0.7, z: 0.2 },
              { pose: "greet", x: 0, z: 1.2, scale: 1.1, you: true, name: courtyard.you },
            ]}
            bow={bows}
          />
        </div>

        <HallSeats t={t} courtyard={courtyard} />

        <section className="tam-bao-section mx-auto mt-14 max-w-5xl" aria-labelledby="tam-bao-title">
          <div className="mx-auto max-w-2xl text-center">
            <p className="tam-bao-eyebrow">{t.tamBao.eyebrow}</p>
            <h3 id="tam-bao-title" className="mt-2 font-display text-3xl font-medium text-wood-dark md:text-4xl">
              {t.tamBao.title}
            </h3>
            <p className="mx-auto mt-3 max-w-xl text-sm leading-7 text-[#76583a] md:text-base">
              {t.tamBao.intro}
            </p>
          </div>
          <div className="mt-7 grid gap-4 text-left md:grid-cols-3">
            {([
              { kind: "buddha", ...t.tamBao.buddha },
              { kind: "dharma", ...t.tamBao.dharma },
              { kind: "sangha", ...t.tamBao.sangha },
            ] as const).map((jewel) => (
              <article key={jewel.kind} className="tam-bao-card">
                <span className="tam-bao-card__mark">
                  <JewelMark kind={jewel.kind} />
                </span>
                <p className="tam-bao-card__label">{jewel.label}</p>
                <h4 className="mt-1 font-display text-2xl text-wood-dark">{jewel.name}</h4>
                <p className="mt-3 text-sm leading-7 text-[#76583a]">{jewel.body}</p>
              </article>
            ))}
          </div>
        </section>

        <div id="niem-phat" className="paper scroll-mt-6 mx-auto mt-6 max-w-2xl text-center text-wood-dark">
          <h3 className="font-display text-3xl">{current.name}</h3>
          <p className="mt-2 text-wood">{current.about}</p>
          <p className="font-display mt-6 text-2xl text-gold-dark">
            {current.chant}
          </p>
          <Beads n={count} label={t.beads} />
          <div className="mt-2 flex flex-wrap items-center justify-center gap-4">
            <button type="button" onClick={recite} className="btn-primary">
              {t.chant}
            </button>
            <button
              type="button"
              onClick={() => {
                ringBell(196);
                bow();
              }}
              className="btn-ghost"
            >
              {t.bow}
            </button>
            <output className="min-w-20 text-leaf-dark">
              {t.count.replace("{n}", String(count))}
            </output>
          </div>
          {count > 0 && (
            <button
              type="button"
              onClick={() => setCounts((c) => ({ ...c, [deity]: 0 }))}
              className="mt-3 cursor-pointer text-sm text-wood underline hover:text-wood-dark"
            >
              {t.reset}
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
