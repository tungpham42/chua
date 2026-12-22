"use client";
import { useState } from "react";
import { useCourtyard } from "./CourtyardProvider";
import type { Dictionary } from "@/i18n/dictionaries";

/** Lets a novice who is already in switch between the boy's and the girl's look, or get a new name, in any room. */
export default function GenderSwitch({ t }: { t: Dictionary["courtyard"] }) {
  const { status, me, members, myGender, changeGender, resetName } = useCourtyard();
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState<"gender" | "name" | null>(null);
  const [renamed, setRenamed] = useState(false);

  if (status !== "joined") return null;

  /** Follows the member list, so a change made in another tab shows here too. */
  const myName = members.find((m) => m.uid === me)?.name ?? "";

  async function run(kind: "gender" | "name", change: () => Promise<boolean>) {
    setBusy(true);
    setFailed(null);
    setRenamed(false);
    const ok = await change();
    if (!ok) setFailed(kind);
    else setRenamed(kind === "name");
    setBusy(false);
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
    <fieldset data-no-walk className="bg-cream px-4 py-4 text-center text-wood-dark">
      <legend className="sr-only">{t.changeGender}</legend>
      <p aria-hidden className="mb-2 text-sm">{t.changeGender}</p>
      <div className="flex flex-wrap justify-center gap-3">
        {(["male", "female"] as const).map((g) => (
          <button
            key={g}
            type="button"
            onClick={() => run("gender", () => changeGender(g))}
            disabled={busy || myGender === g}
            aria-pressed={myGender === g}
            className={`rounded-full border border-gold-dark px-5 py-1.5 text-sm ${myGender === g ? "bg-gold font-semibold" : "bg-ivory"}`}
          >
            {t[g]}
          </button>
        ))}
      </div>
      <button
        type="button"
        onClick={() => run("name", resetName)}
        disabled={busy || !myGender}
        className="mt-3 rounded-full border border-gold-dark bg-ivory px-5 py-1.5 text-sm"
      >
        {t.resetName}
      </button>
      <p role="status" className="mt-2 text-xs opacity-80">{message}</p>
    </fieldset>
  );
}
