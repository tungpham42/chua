"use client";
import { useEffect, useState } from "react";
import { useCourtyard } from "./CourtyardProvider";
import MemorialWall from "./MemorialWall";
import RoomControls from "./RoomControls";
import RoomStage from "./RoomStage";
import SamplePicker from "./SamplePicker";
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
  ancestors,
}: {
  locale: Locale;
  t: Dictionary["memorial"];
  deities: Dictionary["hall"]["deities"];
  you: string;
  courtyard: Dictionary["courtyard"];
  ancestors: Dictionary["ancestors"];
}) {
  const { deity, setDeity, lit, offerIncense, bows } = useTemple();
  const { status } = useCourtyard();
  const burning = deity in lit;
  const anyLit = Object.keys(lit).length > 0;

  return (
    <section className="room room-memorial">
      <h1
        className={
          locale === "vi" ? "sr-only" : "heading mb-4 px-5 text-center"
        }
      >
        {t.title}
      </h1>
      <MemorialWall locale={locale} t={ancestors} lit={anyLit} />

      <div className="corner corner--memorial mt-4 text-center">
        <div className="tile">
          <p className="lede">{t.body}</p>

          <div
            role="group"
            aria-label={t.choose}
            className="mx-auto mt-6 grid max-w-md grid-cols-3 gap-2"
          >
            {deities.map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => setDeity(d)}
                aria-pressed={d === deity}
                className={`min-h-11 cursor-pointer rounded-2xl border px-2 py-1.5 text-sm leading-snug text-balance transition-colors ${d === deity ? "border-gold bg-gold text-wood-dark font-semibold" : "border-wood/40 text-wood hover:border-gold-dark"}`}
              >
                {names[d].name}
              </button>
            ))}
          </div>
          <p className="mt-3 text-wood">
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
        </div>

        {/* Keyed by statue, so a chosen prayer and its list never carry over to another altar. */}
        <div id="loi-nguyen" className="tile paper scroll-mt-6 text-wood-dark">
          <Prayers key={deity} deity={deity} locale={locale} t={t} />
        </div>
      </div>
    </section>
  );
}

export function Prayers({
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
