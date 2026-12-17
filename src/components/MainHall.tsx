"use client";
import Link from "next/link";
import BuddhaStatue from "./BuddhaStatue";
import HallSeats from "./HallSeats";
import Icon from "./Icon";
import RoomControls from "./RoomControls";
import RoomStage from "./RoomStage";
import { RoomSign } from "./Scenery";
import TieuStage from "./TieuStage";
import { useCourtyard } from "./CourtyardProvider";
import { useTemple } from "./TempleContext";
import type { Deity } from "@/lib/deities";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";

// Centre statue first in the middle: Thích Ca flanked by A Di Đà and Quan Âm.
const arrangement: Deity[] = ["a-di-da", "thich-ca", "quan-am"];

export default function MainHall({
  lang,
  t,
  courtyard,
  names,
}: {
  lang: Locale;
  t: Dictionary["hall"];
  courtyard: Dictionary["courtyard"];
  names: Dictionary["pages"]["names"];
}) {
  const { deity, setDeity, bow, bows } = useTemple();
  const { status } = useCourtyard();

  return (
    <section className="room room-hall">
      {/* red lacquer columns at either side */}
      <div aria-hidden className="hall-column left-0" />
      <div aria-hidden className="hall-column right-0" />

      <RoomSign title={t.plaque} body={t.body} />

      <div className="corner corner--hall text-center">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/chanh-dien.webp" alt="" width={1102} height={753} className="area-art gold-frame block h-auto w-full" />

        <div role="group" aria-label={t.choose} className="area-altar hall-altar">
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

        <div className="area-stage">
        <div className="relative mx-auto h-56 max-w-3xl md:h-72">
          {/* Once in the courtyard, the visitors in the hall are the real ones: those who stand walk about here,
              and those who sit take a cushion below. Before that, novices stand in for them. */}
          {status === "joined" ? (
            <RoomStage
              room="hall"
              label={t.scene}
              className="absolute inset-0"
              camera={{ y: 1.6, z: 7.5, look: 1.0 }}
              you={courtyard.you}
              bow={bows}
              skipSeated
            />
          ) : (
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
          )}
        </div>
        <RoomControls t={courtyard} />
        </div>

        <div className="area-seats">
          <HallSeats t={t} courtyard={courtyard} />
        </div>

        <div className="area-links flex flex-wrap justify-center gap-3">
          <Link href={`/${lang}/niem-phat`} className="btn-primary inline-flex items-center gap-2">
            <Icon name="beads" />
            {names["niem-phat"]}
          </Link>
          <Link href={`/${lang}/tam-bao`} className="btn-primary inline-flex items-center gap-2">
            <Icon name="jewels" />
            {names["tam-bao"]}
          </Link>
        </div>
      </div>
    </section>
  );
}
