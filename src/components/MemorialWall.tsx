"use client";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { formatLunar, formatSolar, type Ancestor } from "@/lib/ancestors";
import { nextAnniversary } from "@/lib/lunar";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";

// Positions measured on public/art/khu-tuong-niem.webp (1672 × 941).
const W = 1672;
const H = 941;
const columns = [443, 563, 682, 801, 919, 1036, 1153, 1271];
const rows = [
  { top: 213, plate: 313 },
  { top: 333, plate: 433 },
  { top: 453, plate: 554 },
];
const PER_WALL = columns.length * rows.length;

const x = (px: number) => `${(px / W) * 100}%`;
const y = (px: number) => `${(px / H) * 100}%`;

export default function MemorialWall({ locale, t, lit }: { locale: Locale; t: Dictionary["ancestors"]; lit: boolean }) {
  const [items, setItems] = useState<Ancestor[]>([]);
  const [state, setState] = useState<"loading" | "ready" | "error">("loading");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(0);
  const [chosen, setChosen] = useState<Ancestor | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);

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

  useEffect(() => {
    if (chosen) dialog.current?.showModal();
  }, [chosen]);

  const needle = query.trim().toLocaleLowerCase("vi");
  const found = items.filter((a) => a.fullName.toLocaleLowerCase("vi").includes(needle));
  const walls = Math.max(1, Math.ceil(found.length / PER_WALL));
  const wall = Math.min(page, walls - 1);
  const shown = found.slice(wall * PER_WALL, (wall + 1) * PER_WALL);
  const anniversary = chosen && nextAnniversary(chosen.death.lunar);

  return (
    <>
      {/* Wide screens: tablets sit in the painted niches. Narrower: the same painting frames a grid (see rooms.css). */}
      <div className="wall">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/art/khu-tuong-niem.webp" alt={t.painting} width={W} height={H} className="wall__art" />

        <div className="wall__grid">
          {rows.flatMap((row, r) =>
            columns.map((cx, c) => {
              const a = shown[r * columns.length + c];
              // Places in the painting, used only where the painting shows whole.
              const niche = { "--l": x(cx - 54), "--t": y(row.top), "--w": x(108), "--h": y(row.plate - row.top + 8) } as CSSProperties;
              const plate = { "--l": x(cx - 34), "--t": y(row.plate - 7), "--w": x(68), "--h": y(14) } as CSSProperties;
              return (
                <div key={`${r}-${c}`} className={a ? "wall__cell" : "wall__cell wall__cell--empty"}>
                  {a && (
                    <button type="button" onClick={() => setChosen(a)} aria-label={a.fullName} title={a.fullName} className="niche" style={niche}>
                      <span className="tablet">
                        <span>{a.fullName}</span>
                      </span>
                    </button>
                  )}
                  {/* Covers the painting's placeholder lettering, with or without a name. */}
                  <span aria-hidden className="nameplate" style={plate}>
                    {a && `${a.birth.solar.slice(0, 4)}–${a.death.solar.slice(0, 4)}`}
                  </span>
                </div>
              );
            }),
          )}
        </div>

        {/* The painted incense sticks catch light and smoke once incense is offered. */}
        <div aria-hidden className="wall__altar">
          {lit && (
            <svg viewBox="0 0 80 140" className="wall__incense">
              {[[24, 106], [32, 101], [40, 90], [47, 101], [54, 106]].map(([cx, cy], i) => (
                <g key={cx}>
                  <path className="incense-smoke" style={{ animationDelay: `${i * 0.7}s` }} d={`M${cx} ${cy} c-10 -12 10 -18 0 -32 s9 -18 0 -34`} />
                  <circle cx={cx} cy={cy} r="2.6" fill="#ff6a2a" className="glow-pulse" />
                </g>
              ))}
            </svg>
          )}
        </div>
      </div>

      <div className="mx-auto mt-4 flex max-w-xl flex-wrap items-center justify-center gap-3 px-5">
        <input
          type="search"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setPage(0);
          }}
          aria-label={t.search}
          placeholder={t.search}
          className="field min-w-0 flex-1"
        />
        {walls > 1 && (
          <div className="flex items-center gap-2 text-sm">
            <button type="button" disabled={wall === 0} onClick={() => setPage(wall - 1)} className="wall-turn" aria-label={t.previous}>
              ‹
            </button>
            <span>
              {wall + 1} / {walls}
            </span>
            <button type="button" disabled={wall === walls - 1} onClick={() => setPage(wall + 1)} className="wall-turn" aria-label={t.next}>
              ›
            </button>
          </div>
        )}
      </div>
      <p role="status" className="mt-2 px-5 text-center text-sm text-wood">
        {state === "loading" ? t.loading : state === "error" ? t.loadError : !items.length ? t.empty : !found.length ? t.noMatch : t.hint}
      </p>

      <dialog
        ref={dialog}
        onClose={() => setChosen(null)}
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
    </>
  );
}
