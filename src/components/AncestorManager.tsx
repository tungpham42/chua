"use client";
import { useCallback, useEffect, useState } from "react";
import {
  ANCESTOR_NAME_MAX,
  formatLunar,
  formatSolar,
  type Ancestor,
  type DualDate,
} from "@/lib/ancestors";
import {
  lunarToSolar,
  MAX_YEAR,
  MIN_YEAR,
  solarToLunar,
  todayInVietnam,
} from "@/lib/lunar";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";

type T = Dictionary["ancestors"];
type Request = (init?: RequestInit, path?: string) => Promise<unknown>;

// What is typed in the form. `typed` remembers which calendars were entered by hand,
// so that converting one never overwrites what the admin wrote in the other.
type Draft = {
  solar: string;
  day: string;
  month: string;
  year: string;
  leap: boolean;
  typed: { solar: boolean; lunar: boolean };
};

const emptyDate: Draft = {
  solar: "",
  day: "",
  month: "",
  year: "",
  leap: false,
  typed: { solar: false, lunar: false },
};
const toLunar = (d: Draft) => ({
  day: Number(d.day),
  month: Number(d.month),
  year: Number(d.year),
  leap: d.leap,
});
const toDual = (d: Draft): DualDate => ({ solar: d.solar, lunar: toLunar(d) });

const fromLunar = (l: DualDate["lunar"]) => ({
  day: String(l.day),
  month: String(l.month),
  year: String(l.year),
  leap: l.leap,
});

const differs = (d: Draft) => {
  const c = solarToLunar(d.solar);
  const l = toLunar(d);
  return (
    !!c &&
    !!l.day &&
    !!l.month &&
    String(l.year).length === 4 &&
    (c.day !== l.day ||
      c.month !== l.month ||
      c.year !== l.year ||
      c.leap !== l.leap)
  );
};

function toDraft({ solar, lunar }: DualDate): Draft {
  const d = { ...emptyDate, solar, ...fromLunar(lunar) };
  // A saved pair that disagrees was corrected on purpose: keep both sides as they are.
  const own = differs(d);
  return { ...d, typed: { solar: own, lunar: own } };
}

function DateFields({
  legend,
  value,
  onChange,
  t,
}: {
  legend: string;
  value: Draft;
  onChange: (d: Draft) => void;
  t: T;
}) {
  function setSolar(solar: string) {
    const next = { ...value, solar, typed: { ...value.typed, solar: true } };
    const lunar = !value.typed.lunar && solarToLunar(solar);
    onChange(lunar ? { ...next, ...fromLunar(lunar) } : next);
  }

  function setLunar(patch: Partial<Draft>) {
    const next = { ...value, ...patch, typed: { ...value.typed, lunar: true } };
    if (!value.typed.solar) next.solar = lunarToSolar(toLunar(next)) ?? "";
    onChange(next);
  }

  function reconvert() {
    const lunar = solarToLunar(value.solar);
    if (lunar)
      onChange({
        ...value,
        ...fromLunar(lunar),
        typed: { solar: true, lunar: false },
      });
  }

  const numbers = [
    ["day", t.day, 1, 30],
    ["month", t.month, 1, 12],
    ["year", t.year, MIN_YEAR - 1, MAX_YEAR],
  ] as const;

  return (
    <fieldset className="rounded-3xl bg-wood/5 p-4">
      <legend className="float-left mb-2 w-full font-display text-lg">
        {legend}
      </legend>
      <label className="clear-both block text-sm text-leaf-dark">
        {t.solar}
        <input
          type="date"
          min={`${MIN_YEAR}-01-01`}
          max={todayInVietnam()}
          value={value.solar}
          onChange={(e) => setSolar(e.target.value)}
          className="field mt-1 text-wood-dark"
        />
      </label>
      <p className="mt-3 text-sm text-leaf-dark">{t.lunar}</p>
      <div className="mt-1 grid grid-cols-[1fr_1fr_1.4fr] gap-2">
        {numbers.map(([key, label, min, max]) => (
          <input
            key={key}
            type="number"
            min={min}
            max={max}
            inputMode="numeric"
            aria-label={`${legend}, ${t.lunar}: ${label}`}
            placeholder={label}
            value={value[key]}
            onChange={(e) => setLunar({ [key]: e.target.value })}
            className="field"
          />
        ))}
      </div>
      <label className="mt-2 flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          checked={value.leap}
          onChange={(e) => setLunar({ leap: e.target.checked })}
          className="accent-lantern"
        />
        {t.leap}
      </label>
      {differs(value) && (
        <p role="status" className="mt-2 text-sm text-gold-dark">
          {t.mismatch}{" "}
          <button
            type="button"
            onClick={reconvert}
            className="cursor-pointer underline"
          >
            {t.reconvert}
          </button>
        </p>
      )}
    </fieldset>
  );
}

export default function AncestorManager({
  locale,
  t,
  request,
}: {
  locale: Locale;
  t: T;
  request: Request;
}) {
  const [items, setItems] = useState<Ancestor[] | null>(null);
  const [editing, setEditing] = useState<string | null>(null);
  const [fullName, setFullName] = useState("");
  const [birth, setBirth] = useState(emptyDate);
  const [death, setDeath] = useState(emptyDate);
  const [query, setQuery] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/ancestors", { cache: "no-store" });
      if (!res.ok) throw new Error();
      setItems(await res.json());
    } catch {
      setError(t.loadError);
    }
  }, [t]);

  useEffect(() => {
    load();
  }, [load]);

  function reset() {
    setEditing(null);
    setFullName("");
    setBirth(emptyDate);
    setDeath(emptyDate);
    setError("");
  }

  function edit(a: Ancestor) {
    setEditing(a.id);
    setFullName(a.fullName);
    setBirth(toDraft(a.birth));
    setDeath(toDraft(a.death));
    setError("");
    document
      .getElementById("ancestor-form")
      ?.scrollIntoView({ block: "start" });
  }

  async function save(e: React.SyntheticEvent) {
    e.preventDefault();
    if (busy) return;
    if (death.solar < birth.solar) return setError(t.order);
    setBusy(true);
    setError("");
    try {
      await request(
        {
          method: editing ? "PUT" : "POST",
          body: JSON.stringify({
            id: editing ?? undefined,
            fullName,
            birth: toDual(birth),
            death: toDual(death),
          }),
        },
        "ancestors",
      );
      reset();
      await load();
    } catch (e) {
      // What was typed stays in the form. The status tells apart bad data (400), sign-in (403) and server (500) errors.
      setError(`${t.saveError} [${(e as Error).message}]`);
    }
    setBusy(false);
  }

  async function remove(a: Ancestor) {
    if (!window.confirm(t.confirm.replace("{name}", a.fullName))) return;
    try {
      await request(
        { method: "DELETE", body: JSON.stringify({ id: a.id }) },
        "ancestors",
      );
      if (editing === a.id) reset();
      await load();
    } catch {
      setError(t.saveError);
    }
  }

  const needle = query.trim().toLocaleLowerCase("vi");
  const shown = items?.filter((a) =>
    a.fullName.toLocaleLowerCase("vi").includes(needle),
  );

  return (
    <section className="mt-4 mb-10">
      <h2 className="font-display text-2xl">
        {t.title}
        {items && ` (${items.length})`}
      </h2>
      <form
        id="ancestor-form"
        onSubmit={save}
        className="mt-4 scroll-mt-4 space-y-3"
      >
        <input
          maxLength={ANCESTOR_NAME_MAX}
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          aria-label={t.fullName}
          placeholder={t.fullName}
          className="field"
        />
        <div className="grid gap-3 sm:grid-cols-2">
          <DateFields
            legend={t.birth}
            value={birth}
            onChange={setBirth}
            t={t}
          />
          <DateFields
            legend={t.death}
            value={death}
            onChange={setDeath}
            t={t}
          />
        </div>
        <div className="flex flex-wrap gap-2">
          <button disabled={busy} className="btn-primary disabled:opacity-60">
            {editing ? t.save : t.add}
          </button>
          {editing && (
            <button type="button" onClick={reset} className="btn-ghost">
              {t.cancel}
            </button>
          )}
        </div>
        <p role="alert" className="min-h-6 text-sm text-gold-dark">
          {error}
        </p>
      </form>

      <input
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        aria-label={t.search}
        placeholder={t.search}
        className="field"
      />
      {shown?.length === 0 && (
        <p className="mt-3 text-wood/70">{needle ? t.noMatch : t.empty}</p>
      )}
      <ul className="mt-4 space-y-3">
        {shown?.map((a) => (
          <li key={a.id} className="rounded-3xl bg-wood/5 p-5">
            <p className="font-display text-xl break-words">{a.fullName}</p>
            <dl className="mt-1 text-sm">
              {(
                [
                  [t.birth, a.birth],
                  [t.death, a.death],
                ] as const
              ).map(([label, d]) => (
                <div key={label} className="mt-1">
                  <dt className="text-leaf-dark">{label}</dt>
                  <dd>{formatSolar(d.solar, locale)}</dd>
                  <dd className="text-wood/70">
                    {formatLunar(d.lunar, locale)}
                  </dd>
                </div>
              ))}
            </dl>
            <div className="mt-3 flex gap-4 text-sm text-gold-dark">
              <button
                type="button"
                onClick={() => edit(a)}
                className="cursor-pointer underline"
              >
                {t.edit}
              </button>
              <button
                type="button"
                onClick={() => remove(a)}
                className="cursor-pointer underline"
              >
                {t.remove}
              </button>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
