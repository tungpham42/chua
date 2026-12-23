"use client";
import { useState } from "react";
import type { NameResult } from "./CourtyardProvider";
import NamePicker from "./NamePicker";
import type { Gender } from "@/lib/courtyard";
import type { Dictionary } from "@/i18n/dictionaries";

/**
 * Asks a first-time visitor their gender, then offers names to match. Picking one steps into the courtyard,
 * as does leaving the choice to the temple.
 */
export default function GenderChoice({
  t,
  onChoose,
}: {
  t: Dictionary["courtyard"];
  onChoose: (gender: Gender, name?: string) => Promise<NameResult>;
}) {
  const [gender, setGender] = useState<Gender | null>(null);
  const [picking, setPicking] = useState(false);

  return (
    <fieldset data-no-walk className="mt-3">
      <legend className="mx-auto mb-3">{t.chooseGender}</legend>
      <div className="flex flex-wrap justify-center gap-3">
        {(["male", "female"] as const).map((g) => (
          <button
            key={g}
            type="button"
            onClick={() => setGender(g)}
            disabled={picking}
            aria-pressed={gender === g}
            className={`btn-primary ${gender && gender !== g ? "opacity-50" : ""}`}
          >
            {t[g]}
          </button>
        ))}
      </div>
      {gender && (
        <>
          <NamePicker
            t={t}
            gender={gender}
            onPick={async (name) => {
              setPicking(true);
              const result = await onChoose(gender, name);
              setPicking(false);
              return result;
            }}
          />
          <button
            type="button"
            onClick={() => onChoose(gender)}
            disabled={picking}
            className="mx-auto mt-2 block cursor-pointer text-sm underline underline-offset-4 disabled:cursor-default disabled:opacity-60"
          >
            {t.anyName}
          </button>
        </>
      )}
    </fieldset>
  );
}
