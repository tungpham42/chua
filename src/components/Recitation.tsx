"use client";
import BuddhaStatue from "./BuddhaStatue";
import RoomFloor from "./RoomFloor";
import RoomIncense from "./RoomIncense";
import { RoomSign } from "./Scenery";
import { useTemple } from "./TempleContext";
import { ringBell } from "@/lib/bell";
import { deities } from "@/lib/deities";
import type { Dictionary } from "@/i18n/dictionaries";

const BEADS = 108;

export default function Recitation({
  t,
  pages,
  courtyard,
  incense,
}: {
  t: Dictionary["hall"];
  pages: Dictionary["pages"];
  courtyard: Dictionary["courtyard"];
  incense: Dictionary["memorial"];
}) {
  const { deity, setDeity, bow, counts, setCounts } = useTemple();
  const count = counts[deity] ?? 0;
  const current = t.deities[deity];

  function recite() {
    const next = count >= BEADS ? 1 : count + 1;
    // A bell marks the end of each round of the beads.
    if (next === BEADS) ringBell(261);
    ringBell(196);
    setCounts((c) => ({ ...c, [deity]: next }));
  }

  return (
    <section className="room room-recite">
      <RoomSign title={pages.names["niem-phat"]} body={pages.recitePrompt} />

      <div className="corner corner--recite text-center">
        <div className="area-pick">
          <div
            role="group"
            aria-label={t.choose}
            className="flex justify-center gap-3 md:gap-8"
          >
            {deities.map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => setDeity(d)}
                aria-pressed={d === deity}
                className="medallion"
              >
                <BuddhaStatue
                  deity={d}
                  className="h-full w-full rounded-full"
                />
                <span className="sr-only">{t.deities[d].name}</span>
              </button>
            ))}
          </div>
          <h2 className="font-display mt-6 text-3xl text-gold-light">
            {current.name}
          </h2>
          <p className="mt-2 text-cream/85">{current.about}</p>
        </div>

        {/* the whole string of beads is the button's frame: the chant sits inside it */}
        <div className="area-ring recite-ring">
          <svg
            viewBox="0 0 200 212"
            role="img"
            aria-label={`${t.beads}: ${count} / ${BEADS}`}
            className="absolute inset-0 h-full w-full overflow-visible"
          >
            {Array.from({ length: BEADS }, (_, i) => {
              const a = (i / BEADS) * Math.PI * 2 - Math.PI / 2;
              return (
                <circle
                  key={i}
                  cx={100 + Math.cos(a) * 94}
                  cy={100 + Math.sin(a) * 94}
                  r={i === 0 ? 5 : 2.8}
                  fill={i < count ? "#ffd66a" : "#7a431d"}
                  stroke={i < count ? "#fff3c4" : "#c9974f"}
                  strokeWidth=".6"
                />
              );
            })}
            <path d="M100 199 v8" stroke="#c9974f" strokeWidth="2" />
            <ellipse cx="100" cy="212" rx="4" ry="6" fill="#c8402f" />
          </svg>
          <button type="button" onClick={recite} className="recite-core">
            <span className="font-display block text-xl leading-snug text-balance md:text-2xl">
              {current.chant}
            </span>
            <output className="mt-3 block text-sm">
              {t.count.replace("{n}", String(count))}
            </output>
            <span className="btn-primary mt-3">{t.chant}</span>
          </button>
        </div>

        <div className="area-acts flex justify-center gap-3">
          <button
            type="button"
            onClick={() => {
              ringBell(196);
              bow();
            }}
            className="btn-primary"
          >
            {t.bow}
          </button>
          {count > 0 && (
            <button
              type="button"
              onClick={() => setCounts((c) => ({ ...c, [deity]: 0 }))}
              className="cursor-pointer rounded-full border border-gold/60 px-6 py-2 text-cream"
            >
              {t.reset}
            </button>
          )}
        </div>
      </div>

      <div className="relative mt-6 px-3">
        <RoomIncense t={incense} />
      </div>

      <RoomFloor
        room="recite"
        label={pages.names["niem-phat"]}
        courtyard={courtyard}
      />
    </section>
  );
}
