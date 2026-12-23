"use client";
import { useState } from "react";
import { useCourtyard, type NameResult } from "./CourtyardProvider";
import NamePicker from "./NamePicker";
import type { Gender } from "@/lib/courtyard";
import type { Dictionary } from "@/i18n/dictionaries";

const HAIR = "#3a2418";
const RIBBON = "#e0526f";

/** Each choice's symbol and colours, written out in full so that Tailwind finds the classes. */
const LOOKS = {
  male: {
    symbol: "M10 9a5.5 5.5 0 1 0 .1 0ZM14 10.5 20 4.5M14.5 4H20.5V10",
    disc: "from-[#dcefd0] to-leaf-light",
    badge: "bg-leaf-dark",
  },
  female: {
    symbol: "M12 3a5.5 5.5 0 1 0 .1 0ZM12 14v7.5M8.5 18h7",
    disc: "from-[#ffe3ea] to-lotus",
    badge: "bg-[#b84a68]",
  },
} satisfies Record<Gender, { symbol: string; disc: string; badge: string }>;

/** The novice's face, with the same hair as in the halls: a forelock for a boy, two tied buns for a girl. */
function NoviceFace({ gender }: { gender: Gender }) {
  return (
    <svg viewBox="0 0 100 100" aria-hidden className="size-full">
      {gender === "female" &&
        [24, 76].map((x) => <circle key={x} cx={x} cy="27" r="13" fill={HAIR} />)}
      {/* robe and collar */}
      <path d="M18 100C20 80 34 74 50 74S80 80 82 100Z" fill="#a67c52" />
      <path d="M36 76 50 90 64 76" fill="none" stroke="#6f4a30" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="22" cy="52" r="7" fill="#ffd7bf" />
      <circle cx="78" cy="52" r="7" fill="#ffd7bf" />
      <ellipse cx="50" cy="47" rx="29" ry="30" fill="#ffe0cb" />
      {gender === "male" ? (
        <path d="M39 20C40 9 52 3 65 8C57 10 60 15 62 20C55 27 45 27 39 20Z" fill={HAIR} />
      ) : (
        <path d="M28 30 37 24M72 30 63 24" stroke={RIBBON} strokeWidth="6" strokeLinecap="round" />
      )}
      <g fill="none" stroke={HAIR} strokeWidth="3" strokeLinecap="round">
        <path d="M33 49q6-7 12 0M55 49q6-7 12 0" />
        {gender === "female" && <path d="m33 49-4-3M67 49l4-3" strokeWidth="2.2" />}
      </g>
      <circle cx="31" cy="58" r="5.5" fill="#ff9d8f" opacity=".6" />
      <circle cx="69" cy="58" r="5.5" fill="#ff9d8f" opacity=".6" />
      <path d="M42 60q8 11 16 0Z" fill="#8a2f2b" />
    </svg>
  );
}

/**
 * Lets a novice who is already in switch between the boy's and the girl's look, pick a suggested name or be
 * given a new one, in any room.
 */
export default function GenderSwitch({ t }: { t: Dictionary["courtyard"] }) {
  const { status, me, members, myGender, changeGender, chooseName, resetName } = useCourtyard();
  const [pending, setPending] = useState<Gender | "name" | "pick" | null>(null);
  const [failed, setFailed] = useState<"gender" | "name" | null>(null);
  const [renamed, setRenamed] = useState(false);

  if (status !== "joined") return null;

  const busy = pending !== null;
  /** Follows the member list, so a change made in another tab shows here too. */
  const myName = members.find((m) => m.uid === me)?.name ?? "";

  async function run(what: Gender | "name", change: () => Promise<boolean>) {
    const kind = what === "name" ? "name" : "gender";
    setPending(what);
    setFailed(null);
    setRenamed(false);
    const ok = await change();
    if (!ok) setFailed(kind);
    else setRenamed(kind === "name");
    setPending(null);
  }

  /** The picker shows what went wrong itself; here we only say the new name. */
  async function pick(name: string): Promise<NameResult> {
    setPending("pick");
    setFailed(null);
    setRenamed(false);
    const result = await chooseName(name);
    setRenamed(result === "ok");
    setPending(null);
    return result;
  }

  const message =
    failed === "gender"
      ? t.changeGenderError
      : failed === "name"
        ? t.resetNameError
        : renamed
          ? t.youAre.replace("{name}", myName)
          : t.changeGenderHint;

  return (
    <fieldset data-no-walk className="bg-gradient-to-b from-cream to-cream-deep px-4 py-8 text-center text-wood-dark">
      <legend className="sr-only">{t.changeGender}</legend>
      <div className="mx-auto max-w-sm rounded-[2rem] border-2 border-gold bg-ivory p-5 shadow-[0_14px_34px_rgb(68_41_26/0.22)]">
        <p aria-hidden className="font-display text-2xl">{t.changeGender}</p>
        {myName && (
          <p key={myName} className="mt-2 inline-block rounded-full bg-wood-dark px-5 py-1 font-display text-xl tracking-wide text-gold-light">
            <span aria-hidden>✦ </span>
            {myName}
            <span aria-hidden> ✦</span>
          </p>
        )}

        <div className="mt-4 grid grid-cols-2 gap-3">
          {(["male", "female"] as const).map((g) => {
            const chosen = myGender === g;
            const look = LOOKS[g];
            return (
              <button
                key={g}
                type="button"
                onClick={() => run(g, () => changeGender(g))}
                disabled={busy || chosen}
                aria-pressed={chosen}
                className={`group relative flex flex-col items-center gap-2 rounded-3xl border-2 px-2 pt-4 pb-3 transition duration-300 ${
                  chosen
                    ? "border-gold bg-gradient-to-b from-gold-light/70 to-gold-light/20 shadow-[0_0_24px_rgb(232_173_53/0.6)]"
                    : "cursor-pointer border-wood/20 bg-cream/40 enabled:hover:-translate-y-1 enabled:hover:border-gold enabled:hover:shadow-lg enabled:active:scale-95 disabled:opacity-60"
                }`}
              >
                {chosen && (
                  <span aria-hidden className="absolute top-2 right-2 grid size-6 place-items-center rounded-full bg-gold text-sm font-bold shadow">
                    ✓
                  </span>
                )}
                <span className="relative block size-24">
                  <span
                    className={`block size-full overflow-hidden rounded-full border-4 border-white bg-gradient-to-b shadow-md transition-transform duration-300 group-enabled:group-hover:scale-110 ${look.disc}`}
                  >
                    <NoviceFace gender={g} />
                  </span>
                  <span className={`absolute -right-1 -bottom-1 grid size-9 place-items-center rounded-full border-2 border-white text-white shadow ${look.badge}`}>
                    <svg viewBox="0 0 24 24" aria-hidden className="size-5 fill-none stroke-current" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                      <path d={look.symbol} />
                    </svg>
                  </span>
                  {pending === g && (
                    <span aria-hidden className="absolute -inset-1.5 animate-spin rounded-full border-4 border-gold border-t-transparent" />
                  )}
                </span>
                <span className="font-semibold">{t[g]}</span>
              </button>
            );
          })}
        </div>

        {myGender && <NamePicker t={t} gender={myGender} current={myName} disabled={busy} onPick={pick} />}

        <button
          type="button"
          onClick={() => run("name", resetName)}
          disabled={busy || !myGender}
          className="btn-primary mt-4 flex w-full items-center justify-center gap-2 disabled:cursor-default disabled:opacity-60"
        >
          <svg
            viewBox="0 0 24 24"
            aria-hidden
            className={`size-5 fill-none stroke-current ${pending === "name" ? "animate-spin" : ""}`}
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M20 11a8 8 0 0 0-14.5-3.5M4 4v4h4M4 13a8 8 0 0 0 14.5 3.5M20 20v-4h-4" />
          </svg>
          {t.resetName}
        </button>
        <p role="status" className={`mt-3 text-sm ${failed ? "font-semibold text-[#a3302a]" : "text-wood"}`}>
          {message}
        </p>
      </div>
    </fieldset>
  );
}
