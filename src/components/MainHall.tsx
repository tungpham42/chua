"use client";
import type { CSSProperties } from "react";
import Link from "next/link";
import BuddhaStatue from "./BuddhaStatue";
import HallSeats from "./HallSeats";
import Icon from "./Icon";
import RoomControls from "./RoomControls";
import RoomIncense from "./RoomIncense";
import RoomStage, { FLOOR_CAMERA } from "./RoomStage";
import { RoomSign } from "./Scenery";
import { useTemple } from "./TempleContext";
import type { Deity } from "@/lib/deities";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";

// Centre statue first in the middle: Thích Ca flanked by A Di Đà and Quan Âm.
const arrangement: Deity[] = ["a-di-da", "thich-ca", "quan-am"];

/** Lanterns hanging from the beams: place across the hall (%), length of the cord (rem), sway delay (s). */
const lanterns = [
  [9, 1.4, 0],
  [24, 2.8, -1.2],
  [76, 2.8, -2.1],
  [91, 1.4, -0.6],
] as const;

/** Motes of incense smoke and gold dust rising through the light: left (%), size (px), duration (s), delay (s). */
const motes = [
  [8, 3, 14, 0], [17, 2, 18, -6], [26, 4, 16, -3], [35, 2, 20, -11], [44, 3, 15, -8], [53, 2, 19, -2],
  [62, 4, 17, -13], [71, 3, 21, -5], [80, 2, 16, -9], [89, 3, 18, -1], [48, 2, 22, -15], [93, 4, 19, -7],
] as const;

const css = (vars: Record<string, string | number>) => vars as CSSProperties;

/** A tall red candle with a flickering flame, standing either side of the altar. */
function Candle() {
  return (
    <span aria-hidden className="hall-candle">
      <i className="hall-candle__flame" />
      <i className="hall-candle__wax" />
    </span>
  );
}

export default function MainHall({
  lang,
  t,
  courtyard,
  names,
  incense,
}: {
  lang: Locale;
  t: Dictionary["hall"];
  courtyard: Dictionary["courtyard"];
  names: Dictionary["pages"]["names"];
  incense: Dictionary["memorial"];
}) {
  const { deity, setDeity, bow, bows } = useTemple();

  return (
    <section className="room room-hall">
      {/* the atmosphere: lacquer columns, a beamed ceiling with lanterns, light from the altar, drifting motes */}
      <div aria-hidden className="hall-column left-0" />
      <div aria-hidden className="hall-column right-0" />
      <div aria-hidden className="hall-beam" />
      <div aria-hidden className="hall-lanterns">
        {lanterns.map(([at, cord, delay]) => (
          <span key={at} className="hall-lantern" style={css({ "--at": `${at}%`, "--cord": `${cord}rem`, "--delay": `${delay}s` })}>
            <i />
          </span>
        ))}
      </div>
      <div aria-hidden className="hall-motes">
        {motes.map(([at, size, dur, delay]) => (
          <i key={at} style={css({ "--at": `${at}%`, "--size": `${size}px`, "--dur": `${dur}s`, "--delay": `${delay}s` })} />
        ))}
      </div>

      <RoomSign title={t.plaque} body={t.body} />

      <div className="corner corner--hall text-center">
        {/* the painting of the hall, fading into the altar that stands in front of it */}
        <figure className="area-art hall-banner">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/chanh-dien.webp" alt="" width={1102} height={753} className="hall-banner__img" />
        </figure>

        <div className="area-altar hall-shrine">
          <Candle />
          <div className="hall-shrine__center">
            <div role="group" aria-label={t.choose} className="hall-altar">
              {arrangement.map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => {
                    setDeity(d);
                    bow();
                  }}
                  aria-pressed={d === deity}
                  className={`hall-niche ${d === "thich-ca" ? "hall-niche--main" : ""}`}
                >
                  <span className="hall-niche__arch">
                    <BuddhaStatue deity={d} className="h-auto w-full" />
                  </span>
                  <span className="hall-niche__name">{t.deities[d].name}</span>
                </button>
              ))}
            </div>
            <div aria-hidden className="hall-dais" />
            <p className="hall-hint">{t.choose}</p>
          </div>
          <Candle />
        </div>

        <div className="area-incense">
          <RoomIncense t={incense} />
        </div>

        <div className="area-stage">
          <div className="hall-floor">
            <p className="hall-floor__label">{t.scene}</p>
            <div className="hall-floor__stage">
              {/* The visitors in the hall are the real ones, guests included: those who stand walk about here,
                  and those who sit take a cushion below. */}
              <RoomStage
                room="hall"
                label={t.scene}
                className="absolute inset-0"
                camera={FLOOR_CAMERA}
                you={courtyard.you}
                bow={bows}
                skipSeated
              />
            </div>
            <RoomControls t={courtyard} />
          </div>
        </div>

        <div className="area-seats hall-seats">
          <HallSeats t={t} courtyard={courtyard} />
        </div>

        <nav className="area-links hall-links">
          <Link href={`/${lang}/niem-phat`} className="btn-primary hall-link">
            <Icon name="beads" />
            {names["niem-phat"]}
          </Link>
          <Link href={`/${lang}/tam-bao`} className="btn-primary hall-link">
            <Icon name="jewels" />
            {names["tam-bao"]}
          </Link>
        </nav>
      </div>
    </section>
  );
}
