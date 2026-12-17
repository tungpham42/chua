"use client";
import { useEffect, useState } from "react";
import { useCourtyard } from "./CourtyardProvider";
import Incense from "./Incense";
import RoomControls from "./RoomControls";
import RoomStage from "./RoomStage";
import SamplePicker from "./SamplePicker";
import { RoomSign, Vignette } from "./Scenery";
import TieuStage from "./TieuStage";
import { useTemple } from "./TempleContext";
import { ringBell } from "@/lib/bell";
import { deities, type Deity } from "@/lib/deities";
import { postText, type Sample } from "@/lib/samples";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";

type Prayer = { id: string; text?: string; texts?: Sample; author: string };

export default function MemorialCorner({
  locale,
  t,
  deities: names,
  you,
  courtyard,
}: {
  locale: Locale;
  t: Dictionary["memorial"];
  deities: Dictionary["hall"]["deities"];
  you: string;
  courtyard: Dictionary["courtyard"];
}) {
  const { deity, setDeity, lit, offerIncense, bows } = useTemple();
  const { status } = useCourtyard();
  const burning = deity in lit;
  const anyLit = Object.keys(lit).length > 0;

  return (
    <section className="room room-memorial">
      {/* evening: a moon, and lanterns drifting on the water */}
      <div aria-hidden className="memorial-moon" />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 h-64"
      >
        {[6, 17, 29, 68, 80, 91].map((x, i) => (
          <span
            key={x}
            className="float-lamp"
            style={{
              left: `${x}%`,
              bottom: `${20 + (i % 3) * 55}px`,
              animationDelay: `${-i * 1.3}s`,
            }}
          />
        ))}
      </div>
      <RoomSign title={t.title} body={t.body} />
      <div className="relative mx-auto max-w-3xl px-5 text-center">
        <Vignette art="tuong-niem" className="mx-auto max-w-lg" />

        {/* a low altar: two candles, the burner, memorial tablets */}
        <div className="relative mx-auto mt-10 max-w-xl">
          <div className="flex items-end justify-center gap-6">
            {[0, 1].map((i) => (
              <div key={i} aria-hidden className="flex flex-col items-center">
                <svg viewBox="0 0 30 90" className="h-24">
                  {anyLit && (
                    <circle
                      cx="15"
                      cy="16"
                      r="15"
                      fill="#ffe29a"
                      opacity=".6"
                      className="glow-pulse"
                    />
                  )}
                  <rect
                    x="8"
                    y="30"
                    width="14"
                    height="52"
                    rx="3"
                    fill="#fbf5e6"
                    stroke="#8a5d12"
                  />
                  <path
                    className="flame"
                    d="M15 6 C22 16 21 26 15 30 C9 26 8 16 15 6Z"
                    fill="#ffd66a"
                    stroke="#f08a2a"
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
              </div>
            ))}
            <div className="-mb-2 flex flex-col items-center">
              <Incense lit={burning} />
            </div>
            {[0, 1].map((i) => (
              <div key={i} aria-hidden className="flex flex-col items-center">
                <svg viewBox="0 0 40 90" className="h-24">
                  <path
                    d="M20 6 C34 18 30 32 20 34 C10 32 6 18 20 6Z"
                    fill="#e58aa0"
                    stroke="#a85a70"
                  />
                  <path d="M20 34 V70" stroke="#4f7d4a" strokeWidth="3" />
                  <path
                    d="M10 70 h20 l-3 16 h-14Z"
                    fill="#9a5f3a"
                    stroke="#5a3820"
                  />
                </svg>
              </div>
            ))}
          </div>
          <div
            aria-hidden
            className="wood-grain mx-auto h-5 rounded-t-md border-2 border-[#3a2212]"
          />
          <div
            aria-hidden
            className="mx-auto h-8 rounded-b-md border-x-2 border-b-2 border-[#3a2212] bg-[#5a3820]"
          />
        </div>

        <div
          role="group"
          aria-label={t.choose}
          className="mt-8 flex flex-wrap justify-center gap-2"
        >
          {deities.map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => setDeity(d)}
              aria-pressed={d === deity}
              className={`cursor-pointer rounded-full border px-4 py-1.5 text-sm transition-colors ${d === deity ? "border-gold bg-gold text-wood-dark font-semibold" : "border-cream/40 text-cream hover:border-gold"}`}
            >
              {names[d].name}
            </button>
          ))}
        </div>
        <p className="mt-3 text-cream">
          {t.before.replace("{name}", names[deity].name)}
        </p>
        <button
          type="button"
          onClick={offerIncense}
          disabled={burning}
          className="btn-primary mt-3 disabled:cursor-default disabled:opacity-60"
        >
          {burning ? t.burning : t.incense}
        </button>

        <div className="relative mx-auto mt-2 h-56 max-w-md md:h-64">
          {/* Once in the courtyard, the real visitors in this corner stand praying or sit; before that, two novices do. */}
          {status === "joined" ? (
            <RoomStage
              room="memorial"
              label={t.scene}
              className="absolute inset-0"
              camera={{ y: 1.6, z: 7.5, look: 1.0 }}
              you={you}
              lit={burning}
              bow={bows}
              standing="pray"
            />
          ) : (
            <TieuStage
              label={t.scene}
              className="absolute inset-0"
              camera={{ y: 1.6, z: 7.5, look: 1.0 }}
              lit={burning}
              bow={bows}
              tieus={[
                { pose: "pray", x: -0.5, z: 0 },
                { pose: "pray", x: 0.5, z: 0.1, you: true, name: you },
              ]}
            />
          )}
        </div>
        <RoomControls t={courtyard} withJoin />

        {/* Keyed by statue, so a chosen prayer and its list never carry over to another altar. */}
        <div
          id="loi-nguyen"
          className="paper mx-auto mt-6 max-w-2xl scroll-mt-6 text-wood-dark"
        >
          <Prayers key={deity} deity={deity} locale={locale} t={t} />
        </div>
      </div>
    </section>
  );
}

function Prayers({
  deity,
  locale,
  t,
}: {
  deity: Deity;
  locale: Locale;
  t: Dictionary["memorial"];
}) {
  const [items, setItems] = useState<Prayer[]>([]);
  const [list, setList] = useState<"loading" | "ready" | "error">("loading");
  const [version, setVersion] = useState(0);

  useEffect(() => {
    let stale = false;
    (async () => {
      try {
        const res = await fetch(`/api/prayers?deity=${deity}`);
        if (!res.ok) throw new Error();
        const data = await res.json();
        if (!stale) {
          setItems(data);
          setList("ready");
        }
      } catch {
        if (!stale) setList("error");
      }
    })();
    return () => {
      stale = true;
    };
  }, [deity, version]);

  async function send(sampleId: string, token: string, name: string) {
    const res = await fetch("/api/prayers", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ deity, sampleId, name }),
    });
    if (!res.ok) throw new Error();
    ringBell(261);
    setVersion((v) => v + 1);
  }

  return (
    <div>
      <SamplePicker kind="prayers" locale={locale} t={t} send={send} />
      <ul className="mt-6 space-y-4">
        {list !== "ready" && (
          <li className="text-wood">
            {list === "loading" ? t.loading : t.loadError}
          </li>
        )}
        {list === "ready" && items.length === 0 && (
          <li className="text-wood">{t.empty}</li>
        )}
        {items.map((p) => (
          <li key={p.id} className="rounded-3xl bg-wood/5 p-5">
            <p className="font-display text-lg break-words">
              {postText(p, locale)}
            </p>
            <p className="mt-1 text-sm text-leaf-dark">
              {p.author === "A visitor" ? t.visitor : p.author}
            </p>
          </li>
        ))}
      </ul>
    </div>
  );
}
