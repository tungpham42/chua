"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import type { NameResult } from "./CourtyardProvider";
import type { Gender } from "@/lib/courtyard";
import type { Dictionary } from "@/i18n/dictionaries";

/** A few free names for one gender, to pick from, with a way to see others. */
export default function NamePicker({
  t,
  gender,
  current,
  disabled = false,
  onPick,
}: {
  t: Dictionary["courtyard"];
  gender: Gender;
  /** The name we hold now, which is not offered again. */
  current?: string;
  disabled?: boolean;
  onPick: (name: string) => Promise<NameResult>;
}) {
  /** null while they are being fetched. */
  const [names, setNames] = useState<string[] | null>(null);
  const [pending, setPending] = useState<string | null>(null);
  const [problem, setProblem] = useState<"load" | Exclude<NameResult, "ok"> | null>(null);
  /** Bumped by every fetch, so that a late answer (for the other gender, say) is dropped. */
  const request = useRef(0);

  const load = useCallback(async () => {
    const mine = ++request.current;
    setNames(null);
    try {
      const res = await fetch(`/api/courtyard/names?gender=${gender}`, { cache: "no-store" });
      if (!res.ok) throw new Error(`Suggestions failed: ${res.status}`);
      const { names: found } = (await res.json()) as { names: string[] };
      if (mine === request.current) setNames(found);
    } catch {
      if (mine !== request.current) return;
      setNames([]);
      setProblem("load");
    }
  }, [gender]);

  useEffect(() => {
    setProblem(null);
    load();
  }, [load]);

  async function pick(name: string) {
    setPending(name);
    setProblem(null);
    const result = await onPick(name);
    setPending(null);
    if (result === "ok") return;
    setProblem(result);
    if (result === "taken") load();
  }

  const message = {
    load: t.namesError,
    taken: t.nameTaken,
    soon: t.nameSoon,
    error: t.nameError,
  };
  const busy = disabled || pending !== null;

  return (
    <div data-no-walk role="group" aria-label={t.pickName} className="mt-4 text-center">
      <p aria-hidden className="mb-2 font-semibold">
        {t.pickName}
      </p>
      {names === null ? (
        <p className="py-2 text-sm">{t.loadingNames}</p>
      ) : (
        <ul className="mx-auto grid max-w-xs grid-cols-2 gap-2">
          {names
            .filter((name) => name !== current)
            .map((name) => (
              <li key={name}>
                <button
                  type="button"
                  onClick={() => pick(name)}
                  disabled={busy}
                  aria-busy={pending === name}
                  className={`w-full cursor-pointer rounded-full border-2 border-gold bg-ivory px-3 py-2 font-display text-lg text-wood-dark transition hover:bg-gold-light disabled:cursor-default disabled:opacity-60 ${pending === name ? "animate-pulse" : ""}`}
                >
                  {name}
                </button>
              </li>
            ))}
        </ul>
      )}
      {problem && (
        <p role="alert" className="mx-auto mt-2 max-w-xs rounded-xl bg-ivory px-3 py-1 text-sm font-semibold text-[#a3302a]">
          {message[problem]}
        </p>
      )}
      <button
        type="button"
        onClick={() => {
          setProblem(null);
          load();
        }}
        disabled={busy || names === null}
        className="mt-2 cursor-pointer text-sm underline underline-offset-4 disabled:cursor-default disabled:opacity-60"
      >
        {t.otherNames}
      </button>
    </div>
  );
}
