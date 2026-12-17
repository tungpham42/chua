"use client";
import { useEffect, useRef, useState } from "react";
import { formatLunar, formatSolar, type Ancestor } from "@/lib/ancestors";
import { nextAnniversary } from "@/lib/lunar";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";

/** The names kept in remembrance. */
export function useAncestors() {
  const [items, setItems] = useState<Ancestor[]>([]);
  const [state, setState] = useState<"loading" | "ready" | "error">("loading");

  useEffect(() => {
    let stale = false;
    (async () => {
      try {
        const res = await fetch("/api/ancestors", { cache: "no-store" });
        if (!res.ok) throw new Error();
        const data = await res.json();
        if (!stale) {
          setItems(data);
          setState("ready");
        }
      } catch {
        if (!stale) setState("error");
      }
    })();
    return () => {
      stale = true;
    };
  }, []);

  return { items, state };
}

/** The dates of one ancestor, shown when their tablet is chosen. */
export default function AncestorCard({
  locale,
  t,
  chosen,
  onClose,
}: {
  locale: Locale;
  t: Dictionary["ancestors"];
  chosen: Ancestor | null;
  onClose: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    if (chosen) dialog.current?.showModal();
  }, [chosen]);

  const anniversary = chosen && nextAnniversary(chosen.death.lunar);

  return (
    <dialog
      ref={dialog}
      onClose={onClose}
      onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}
      aria-labelledby="ancestor-name"
      className="ancestor-card"
    >
      {chosen && (
        <div className="p-6 text-center">
          <h2 id="ancestor-name" className="font-display text-3xl break-words">
            {chosen.fullName}
          </h2>
          <dl className="mt-4 space-y-3">
            {([[t.birth, chosen.birth], [t.death, chosen.death]] as const).map(([label, d]) => (
              <div key={label}>
                <dt className="text-sm text-leaf-dark">{label}</dt>
                <dd>{formatSolar(d.solar, locale)}</dd>
                <dd className="text-sm text-wood">{formatLunar(d.lunar, locale)}</dd>
              </div>
            ))}
            {anniversary && (
              <div className="border-t border-gold/50 pt-3">
                <dt className="text-sm text-leaf-dark">{t.anniversary}</dt>
                <dd>{formatSolar(anniversary, locale)}</dd>
              </div>
            )}
          </dl>
          <button type="button" autoFocus onClick={() => dialog.current?.close()} className="btn-ghost mt-5">
            {t.close}
          </button>
        </div>
      )}
    </dialog>
  );
}
