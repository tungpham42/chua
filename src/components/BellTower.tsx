"use client";
import { useState } from "react";
import { CurvedRoof, Lantern } from "./Architecture";
import { RoomSign, Vignette } from "./Scenery";
import { useTemple } from "./TempleContext";
import { ringBell } from "@/lib/bell";
import type { Dictionary } from "@/i18n/dictionaries";

export default function BellTower({ t, pages }: { t: Dictionary["courtyard"]; pages: Dictionary["pages"] }) {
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

      <div className="relative mx-auto grid max-w-5xl items-center gap-8 px-4 text-center md:grid-cols-[1.4fr_1fr]">
        <button type="button" onClick={strike} aria-label={t.bell} className="relative mx-auto block w-full max-w-md cursor-pointer">
          {strikes > 0 && (
            <span key={strikes} aria-hidden>
              <span className="bell-ring" />
              <span className="bell-ring" style={{ animationDelay: ".5s" }} />
            </span>
          )}
          <svg viewBox="0 0 400 440" aria-hidden className="block w-full overflow-visible">
            {[52, 326].map((x) => (
              <rect key={x} x={x} y="100" width="22" height="310" fill="#6b4426" stroke="#3a2212" />
            ))}
            <rect x="40" y="405" width="320" height="24" rx="4" fill="#cbbd9b" stroke="#8c7b57" />
            <rect x="46" y="100" width="308" height="20" fill="#5a3820" />
            <CurvedRoof cx={200} y={30} w={370} h={76} />
            <Lantern x={90} y={118} />
            <Lantern x={310} y={118} delay={1.4} />
            <g key={strikes} className={`bell-swing ${strikes ? "ringing" : ""}`}>
              <path d="M200 120 V152" stroke="#44291a" strokeWidth="8" />
              <circle cx="200" cy="156" r="12" fill="none" stroke="#8a5d12" strokeWidth="6" />
              <path d="M165 166 H235 C268 196 270 290 292 352 H108 C130 290 132 196 165 166Z" fill="url(#bronze)" stroke="#6b4a1c" strokeWidth="3" />
              <path d="M140 225 H260 M132 300 H268" stroke="#6b4a1c" strokeWidth="4" />
              <circle cx="200" cy="262" r="24" fill="none" stroke="#6b4a1c" strokeWidth="3" />
              <circle cx="200" cy="262" r="9" fill="#6b4a1c" />
              <rect x="100" y="348" width="200" height="16" rx="8" fill="#8a5d12" />
            </g>
            <defs>
              <linearGradient id="bronze" x1="0" x2="1">
                <stop offset="0" stopColor="#8a5d12" />
                <stop offset=".35" stopColor="#f0c768" />
                <stop offset="1" stopColor="#7a5014" />
              </linearGradient>
            </defs>
          </svg>
        </button>

        <div>
          <Vignette art="thinh-chuong" className="mx-auto max-w-xs" />
          <p className="mt-5 text-wood-dark">{t.bellHint}</p>
          <p role="status" className="font-display mt-3 text-3xl">{pages.strikes.replace("{n}", String(strikes))}</p>
          <button type="button" onClick={strike} className="btn-primary mt-4">{t.bell}</button>
        </div>
      </div>
    </section>
  );
}
