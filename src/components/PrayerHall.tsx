"use client";
import { useEffect, useState } from "react";
import BuddhaStatue from "./BuddhaStatue";
import Incense from "./Incense";
import SamplePicker from "./SamplePicker";
import { ringBell } from "@/lib/bell";
import { deities, type Deity } from "@/lib/deities";
import { postText, type Sample } from "@/lib/samples";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";

type Prayer = {
  id: string;
  text?: string;
  texts?: Sample;
  author: string;
};

const BURN_MS = 60_000;

export default function PrayerHall({
  locale,
  t,
}: {
  locale: Locale;
  t: Dictionary["pray"];
}) {
  const [deity, setDeity] = useState<Deity>("thich-ca");
  const [lit, setLit] = useState<Partial<Record<Deity, number>>>({});
  const [counts, setCounts] = useState<Partial<Record<Deity, number>>>({});
  const current = t.deities[deity];
  const count = counts[deity] ?? 0;

  // Each stick of incense burns for a minute.
  useEffect(() => {
    const ends = Object.values(lit);
    if (!ends.length) return;
    const id = setTimeout(
      () =>
        setLit((l) =>
          Object.fromEntries(
            Object.entries(l).filter(([, end]) => end > Date.now()),
          ),
        ),
      Math.max(0, Math.min(...ends) - Date.now()) + 50,
    );
    return () => clearTimeout(id);
  }, [lit]);

  function offer() {
    ringBell();
    setLit((l) => ({ ...l, [deity]: Date.now() + BURN_MS }));
  }

  function recite() {
    const next = count >= 108 ? 1 : count + 1;
    // A bell marks the end of each round of the beads.
    if (next === 108) ringBell(261);
    setCounts((c) => ({ ...c, [deity]: next }));
  }

  return (
    <div className="mt-12">
      <div
        role="group"
        aria-label={t.choose}
        className="grid grid-cols-3 gap-2 md:gap-5"
      >
        {deities.map((d) => (
          <button
            key={d}
            type="button"
            onClick={() => setDeity(d)}
            aria-pressed={d === deity}
            className={`cursor-pointer rounded-t-full rounded-b-3xl border px-1 pb-4 pt-6 transition-colors md:px-4 ${d === deity ? "border-lantern bg-lantern/10" : "border-jade/20 hover:border-jade/60"}`}
          >
            <BuddhaStatue deity={d} className="mx-auto w-full max-w-56" />
            <span className="font-display mt-3 block text-base leading-snug md:text-2xl">
              {t.deities[d].name}
            </span>
          </button>
        ))}
      </div>

      <div className="mx-auto mt-10 max-w-2xl">
        <h3 className="font-display text-3xl">{current.name}</h3>
        <p className="mt-2 text-mist">{current.about}</p>

        <div className="mt-6">
          <Incense lit={deity in lit} />
          <button
            type="button"
            onClick={offer}
            disabled={deity in lit}
            className="btn-primary mt-3 disabled:cursor-default disabled:opacity-60"
          >
            {deity in lit ? t.burning : t.incense}
          </button>
        </div>

        <div className="mt-10">
          <p className="font-display text-2xl text-lantern">{current.chant}</p>
          <div className="mt-4 flex items-center justify-center gap-4">
            <button type="button" onClick={recite} className="btn-ghost">
              {t.chant}
            </button>
            <output className="min-w-20 text-jade">
              {t.count.replace("{n}", String(count))}
            </output>
          </div>
          {count > 0 && (
            <button
              type="button"
              onClick={() => setCounts((c) => ({ ...c, [deity]: 0 }))}
              className="mt-2 cursor-pointer text-sm text-mist/70 underline hover:text-moon"
            >
              {t.reset}
            </button>
          )}
        </div>

        {/* Keyed by statue, so a chosen prayer and its list never carry over to another altar. */}
        <Prayers key={deity} deity={deity} locale={locale} t={t} />
      </div>
    </div>
  );
}

function Prayers({
  deity,
  locale,
  t,
}: {
  deity: Deity;
  locale: Locale;
  t: Dictionary["pray"];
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
    <div className="mt-12 text-left">
      <SamplePicker kind="prayers" locale={locale} t={t} send={send} />
      <ul className="mt-4 space-y-4">
        {list !== "ready" && (
          <li className="text-mist/70">
            {list === "loading" ? t.loading : t.loadError}
          </li>
        )}
        {list === "ready" && items.length === 0 && (
          <li className="text-mist/70">{t.empty}</li>
        )}
        {items.map((p) => (
          <li key={p.id} className="rounded-3xl bg-moon/5 p-5">
            <p className="font-display text-lg break-words">
              {postText(p, locale)}
            </p>
            <p className="mt-1 text-sm text-jade">
              {p.author === "A visitor" ? t.visitor : p.author}
            </p>
          </li>
        ))}
      </ul>
    </div>
  );
}
