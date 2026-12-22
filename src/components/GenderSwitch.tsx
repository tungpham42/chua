"use client";
import { useState } from "react";
import { useCourtyard } from "./CourtyardProvider";
import type { Dictionary } from "@/i18n/dictionaries";

/** Lets a novice who is already in switch between the boy's and the girl's look, in any room. */
export default function GenderSwitch({ t }: { t: Dictionary["courtyard"] }) {
  const { status, myGender, changeGender } = useCourtyard();
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);

  if (status !== "joined") return null;

  async function choose(gender: "male" | "female") {
    setBusy(true);
    setFailed(false);
    setFailed(!(await changeGender(gender)));
    setBusy(false);
  }

  return (
    <fieldset data-no-walk className="bg-cream px-4 py-4 text-center text-wood-dark">
      <legend className="sr-only">{t.changeGender}</legend>
      <p aria-hidden className="mb-2 text-sm">{t.changeGender}</p>
      <div className="flex flex-wrap justify-center gap-3">
        {(["male", "female"] as const).map((g) => (
          <button
            key={g}
            type="button"
            onClick={() => choose(g)}
            disabled={busy || myGender === g}
            aria-pressed={myGender === g}
            className={`rounded-full border border-gold-dark px-5 py-1.5 text-sm ${myGender === g ? "bg-gold font-semibold" : "bg-ivory"}`}
          >
            {t[g]}
          </button>
        ))}
      </div>
      <p role="status" className="mt-2 text-xs opacity-80">{failed ? t.changeGenderError : t.changeGenderHint}</p>
    </fieldset>
  );
}
