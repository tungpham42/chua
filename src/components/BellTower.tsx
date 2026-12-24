"use client";
import { useState } from "react";
import RoomFloor from "./RoomFloor";
import RoomIncense from "./RoomIncense";
import { RoomSign } from "./Scenery";
import { useTemple } from "./TempleContext";
import { ringBell } from "@/lib/bell";
import type { Dictionary } from "@/i18n/dictionaries";

export default function BellTower({
  t,
  pages,
  incense,
}: {
  t: Dictionary["courtyard"];
  pages: Dictionary["pages"];
  incense: Dictionary["memorial"];
}) {
  const { bow } = useTemple();
  const [strikes, setStrikes] = useState(0);

  function strike() {
    ringBell(150);
    bow();
    setStrikes((n) => n + 1);
  }

  return (
    <section className="room room-bell">
      <RoomSign title={pages.names["thinh-chuong"]} body={pages.bellBody} />

      <div className="corner corner--bell text-center">
        <button type="button" onClick={strike} aria-label={t.bell} className="bell-scene mx-auto block w-full cursor-pointer">
          <span className="bell-frame">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              key={strikes}
              src="/art/thinh-chuong-bell.webp"
              alt=""
              width={1536}
              height={1024}
              className={`block h-auto w-full ${strikes ? "bell-shake" : ""}`}
            />
            {strikes > 0 && (
              <span key={`fx-${strikes}`} aria-hidden className="bell-fx">
                <span className="bell-flash" />
                <span className="bell-waves">
                  <span className="bell-ring" />
                  <span className="bell-ring" style={{ animationDelay: ".5s" }} />
                  <span className="bell-ring" style={{ animationDelay: "1s" }} />
                </span>
              </span>
            )}
          </span>
        </button>

        <div className="tile">
        <p className="text-wood-dark">{t.bellHint}</p>
        <p role="status" className="font-display mt-3 text-3xl">{pages.strikes.replace("{n}", String(strikes))}</p>
        <button type="button" onClick={strike} className="btn-primary mt-4">{t.bell}</button>
        </div>
      </div>

      <div className="relative mx-auto mt-8 max-w-2xl px-4 text-center">
        <RoomIncense t={incense} />
      </div>

      <RoomFloor room="bell" label={pages.names["thinh-chuong"]} courtyard={t} />
    </section>
  );
}
