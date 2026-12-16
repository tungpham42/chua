"use client";
import { useEffect, useState } from "react";
import { useAuth } from "./AuthProvider";
import BuddhaStatue from "./BuddhaStatue";
import Incense from "./Incense";
import { ringBell } from "@/lib/bell";
import { deities, type Deity } from "@/lib/deities";
import type { Dictionary } from "@/i18n/dictionaries";

type Prayer = { id: string; text: string; author: string };
type Status = "" | "sending" | "sent" | "sendError";

const BURN_MS = 60_000;

export default function PrayerHall({ t }: { t: Dictionary["pray"] }) {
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

        {/* Keyed by statue, so a half-written prayer and its list never carry over to another altar. */}
        <Prayers key={deity} deity={deity} t={t} />
      </div>
    </div>
  );
}

function Prayers({ deity, t }: { deity: Deity; t: Dictionary["pray"] }) {
  const { getVisitorToken } = useAuth();
  const [items, setItems] = useState<Prayer[]>([]);
  const [list, setList] = useState<"loading" | "ready" | "error">("loading");
  const [text, setText] = useState("");
  const [name, setName] = useState("");
  const [status, setStatus] = useState<Status>("");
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

  async function submit(e: React.SyntheticEvent) {
    e.preventDefault();
    if (!text.trim() || status === "sending") return;
    setStatus("sending");
    try {
      const token = await getVisitorToken();
      const res = await fetch("/api/prayers", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ deity, text, name }),
      });
      if (!res.ok) throw new Error();
      ringBell(261);
      setText("");
      setStatus("sent");
      setVersion((v) => v + 1);
    } catch {
      setStatus("sendError");
    }
  }

  return (
    <div className="mt-12 text-left">
      <form onSubmit={submit} className="space-y-3">
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          maxLength={40}
          aria-label={t.name}
          placeholder={t.name}
          className="field"
        />
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          maxLength={500}
          rows={3}
          required
          aria-label={t.label}
          placeholder={t.placeholder}
          className="font-display w-full rounded-3xl border border-jade/25 bg-moon/5 p-5 text-lg placeholder:text-mist/50"
        />
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-mist/70">{t.public}</p>
          <button
            disabled={status === "sending"}
            className="btn-primary disabled:opacity-60"
          >
            {status === "sending" ? t.sending : t.send}
          </button>
        </div>
      </form>
      <p role="status" className="mt-3 min-h-6 text-sm text-jade">
        {status && status !== "sending" && t[status]}
      </p>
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
            <p lang="" className="font-display text-lg break-words">
              {p.text}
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
