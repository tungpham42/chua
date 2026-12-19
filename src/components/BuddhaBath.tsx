"use client";
import { useEffect, useState, type CSSProperties } from "react";
import BathEffects from "./BathEffects";
import BathStage from "./BathStage";
import { useCourtyard, useFloorPopulated } from "./CourtyardProvider";
import RoomControls from "./RoomControls";
import { RoomSign } from "./Scenery";
import { useTemple } from "./TempleContext";
import { pourWater } from "@/lib/water";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";

/* Everything placed on the painting is measured in pixels of public/art/tam-phat.webp. */
const W = 1672;
const H = 941;
type Box = [left: number, top: number, width: number, height: number];
const place = ([l, t, w, h]: Box): CSSProperties => ({
  left: `${(l / W) * 100}%`,
  top: `${(t / H) * 100}%`,
  width: `${(w / W) * 100}%`,
  height: `${(h / H) * 100}%`,
});

/** The infant Buddha, his lotus and the golden basin: tapping any of it pours a ladle. */
const BASIN: Box = [1000, 300, 380, 410];
/** The two painted signs, which are in Vietnamese; English readers get a translation laid over them. */
const SIGN_TITLE: Box = [1066, 168, 266, 98];
const SIGN_HALL: Box = [450, 242, 230, 42];

export default function BuddhaBath({
  locale,
  pages,
  t,
}: {
  locale: Locale;
  pages: Dictionary["pages"];
  t: Dictionary["courtyard"];
}) {
  const { bow, bows } = useTemple();
  const { enterRoom } = useCourtyard();
  const populated = useFloorPopulated();
  const [pours, setPours] = useState(0);
  const lines = pages.bathLines;

  // Tell the others we are in this room, and that we left when we go.
  useEffect(() => {
    enterRoom("bath");
    return () => enterRoom(null);
  }, [enterRoom]);

  function pour() {
    pourWater();
    bow();
    setPours((n) => n + 1);
  }

  return (
    <section className="room room-bath">
      <RoomSign title={pages.names["tam-phat"]} body={pages.bathBody} />

      <div className="bath">
        <div className="bath-frame">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/art/tam-phat.webp"
            alt={pages.bathArt}
            width={W}
            height={H}
            fetchPriority="high"
            className="block h-auto w-full"
          />

          {/* the novices who are in this room walk about on the paving */}
          {populated && <BathStage label={t.novices} you={t.you} bow={bows} />}

          {locale === "en" && (
            <>
              <p aria-hidden className="bath-sign" style={place(SIGN_TITLE)}>
                <b>{pages.bathSigns.title}</b>
                <span>{pages.bathSigns.sub}</span>
              </p>
              <p aria-hidden className="bath-sign bath-sign--hall" style={place(SIGN_HALL)}>
                <b>{pages.bathSigns.hall}</b>
              </p>
            </>
          )}

          <button
            type="button"
            className="bath-pour"
            style={place(BASIN)}
            aria-label={pages.bathe}
            onClick={pour}
          />

          {pours > 0 && <BathEffects key={pours} />}
        </div>

        <div className="paper bath-tile">
          <p role="status" className="font-display text-xl text-wood-dark md:text-2xl">
            {pours ? lines[(pours - 1) % lines.length] : pages.bathHint}
          </p>
          <p className="mt-3 text-wood-dark">{pages.bathPours.replace("{n}", String(pours))}</p>
          <button type="button" onClick={pour} className="btn-primary mt-4">
            {pages.bathe}
          </button>
        </div>

        <RoomControls t={t} withJoin seat={false} />
      </div>
    </section>
  );
}
