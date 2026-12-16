"use client";
import { useState } from "react";
import { locales, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import {
  maxSampleLength,
  type Sample,
  type SampleKind,
} from "@/lib/samples";

export type AdminSample = Sample & { kind: SampleKind; custom: boolean };

const languageNames: Record<Locale, string> = {
  vi: "Tiếng Việt",
  en: "English",
};

/** One kind of sample: tick the ones to offer, add new ones, delete added ones. */
export default function SampleManager({
  kind,
  locale,
  t,
  items,
  hidden,
  onOffer,
  onAdd,
  onRemove,
}: {
  kind: SampleKind;
  locale: Locale;
  t: Dictionary["admin"];
  items: AdminSample[];
  hidden: string[];
  onOffer: (id: string, offered: boolean) => void;
  onAdd: (
    kind: SampleKind,
    texts: Partial<Record<Locale, string>>,
  ) => Promise<boolean>;
  onRemove: (id: string) => void;
}) {
  const [texts, setTexts] = useState<Partial<Record<Locale, string>>>({});
  const [busy, setBusy] = useState(false);
  const complete = locales.every((l) => texts[l]?.trim());

  async function submit(e: React.SyntheticEvent) {
    e.preventDefault();
    if (!complete || busy) return;
    setBusy(true);
    // Keep what was typed if saving fails.
    if (await onAdd(kind, texts)) setTexts({});
    setBusy(false);
  }

  return (
    <div className="mt-6">
      <fieldset className="space-y-2">
        <legend className="mb-2 text-leaf-dark">{t[kind]}</legend>
        {items.map((s) => (
          <div
            key={s.id}
            className="flex items-start gap-3 rounded-3xl bg-wood/5 px-5 py-3"
          >
            <label className="flex flex-1 cursor-pointer items-start gap-3">
              <input
                type="checkbox"
                checked={!hidden.includes(s.id)}
                onChange={(e) => onOffer(s.id, e.target.checked)}
                className="mt-1.5 accent-lantern"
              />
              <span className="min-w-0 break-words">
                {s[locale]}
                {locales
                  .filter((l) => l !== locale)
                  .map((l) => (
                    <span key={l} lang={l} className="block text-sm text-wood/70">
                      {s[l]}
                    </span>
                  ))}
              </span>
            </label>
            {s.custom && (
              <button
                type="button"
                onClick={() => onRemove(s.id)}
                className="cursor-pointer text-sm text-gold-dark underline"
              >
                {t.remove}
              </button>
            )}
          </div>
        ))}
      </fieldset>

      <form onSubmit={submit} className="mt-3 space-y-2">
        {locales.map((l) => (
          <input
            key={l}
            lang={l}
            value={texts[l] ?? ""}
            onChange={(e) => setTexts({ ...texts, [l]: e.target.value })}
            required
            maxLength={maxSampleLength}
            aria-label={`${t[kind]}: ${languageNames[l]}`}
            placeholder={languageNames[l]}
            className="field"
          />
        ))}
        <button
          disabled={!complete || busy}
          className="btn-ghost disabled:cursor-default disabled:opacity-60"
        >
          {kind === "prayers" ? t.addPrayer : t.addReflection}
        </button>
      </form>
    </div>
  );
}
