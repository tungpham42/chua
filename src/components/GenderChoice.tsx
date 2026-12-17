import type { Gender } from "@/lib/courtyard";
import type { Dictionary } from "@/i18n/dictionaries";

/** Asks a first-time visitor their gender; choosing one steps into the courtyard. */
export default function GenderChoice({
  t,
  onChoose,
}: {
  t: Dictionary["courtyard"];
  onChoose: (gender: Gender) => void;
}) {
  return (
    <fieldset className="mt-3">
      <legend className="mx-auto mb-3">{t.chooseGender}</legend>
      <div className="flex flex-wrap justify-center gap-3">
        {(["male", "female"] as const).map((g) => (
          <button key={g} type="button" onClick={() => onChoose(g)} className="btn-primary">
            {t[g]}
          </button>
        ))}
      </div>
    </fieldset>
  );
}
