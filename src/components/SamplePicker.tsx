"use client";
import { useEffect, useId, useState } from "react";
import { useAuth } from "./AuthProvider";
import { samples, type Sample, type SampleKind } from "@/lib/samples";
import type { Locale } from "@/i18n/config";
import { NAME_MAX_LENGTH } from "@/lib/name";

type Labels = {
  pick: string;
  send: string;
  sending: string;
  sent: string;
  sendError: string;
  none: string;
  name: string;
  namePlaceholder: string;
};
type Status = "" | "sending" | "sent" | "sendError";

/** The only way for visitors to post: choose from the offered sentences, one unless `multiple`. */
export default function SamplePicker({
  kind,
  locale,
  t,
  send,
  multiple = false,
}: {
  kind: SampleKind;
  locale: Locale;
  t: Labels;
  send: (sampleIds: string[], token: string, name: string) => Promise<void>;
  multiple?: boolean;
}) {
  const { getVisitorToken } = useAuth();
  const [offered, setOffered] = useState<Sample[] | null>(null);
  const [chosen, setChosen] = useState<string[]>([]);
  const [name, setName] = useState("");
  const nameId = useId();
  const [status, setStatus] = useState<Status>("");

  useEffect(() => {
    fetch("/api/samples")
      .then((res) => (res.ok ? res.json() : Promise.reject()))
      .then((data) => setOffered(data[kind]))
      // If the list cannot be read, show the built-in ones: the server still refuses hidden samples.
      .catch(() => setOffered(samples[kind]));
  }, [kind]);

  if (!offered) return null;
  if (!offered.length)
    return <p className="text-center text-wood/70">{t.none}</p>;

  async function submit(e: React.SyntheticEvent) {
    e.preventDefault();
    if (!chosen.length || status === "sending") return;
    setStatus("sending");
    try {
      await send(chosen, await getVisitorToken(), name.trim());
      setChosen([]);
      setStatus("sent");
    } catch {
      setStatus("sendError");
    }
  }

  return (
    <form onSubmit={submit} className="text-left">
      <fieldset className="space-y-2">
        <legend className="mb-3 text-sm text-wood">{t.pick}</legend>
        {offered.map((s) => (
          <label
            key={s.id}
            className="font-display flex cursor-pointer items-center gap-3 rounded-3xl border border-wood/20 px-5 py-3 text-lg hover:border-wood/60 has-checked:border-gold has-checked:bg-gold/10"
          >
            <input
              type={multiple ? "checkbox" : "radio"}
              name={kind}
              value={s.id}
              checked={chosen.includes(s.id)}
              onChange={(e) => {
                const { checked } = e.target;
                setChosen((ids) => {
                  if (!multiple) return [s.id];
                  return checked
                    ? [...ids, s.id]
                    : ids.filter((id) => id !== s.id);
                });
                setStatus("");
              }}
              className="accent-lantern"
            />
            {s[locale]}
          </label>
        ))}
      </fieldset>
      <div className="mt-4">
        <label htmlFor={nameId} className="mb-2 block text-sm text-wood">
          {t.name}
        </label>
        <input
          id={nameId}
          type="text"
          name="name"
          value={name}
          maxLength={NAME_MAX_LENGTH}
          autoComplete="name"
          placeholder={t.namePlaceholder}
          onChange={(e) => {
            setName(e.target.value);
            setStatus("");
          }}
          className="w-full rounded-3xl border border-wood/20 bg-transparent px-5 py-3 text-lg outline-none placeholder:text-wood/50 focus:border-gold"
        />
      </div>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <p role="status" className="text-sm text-leaf-dark">
          {status && status !== "sending" && t[status]}
        </p>
        <button
          disabled={!chosen.length || status === "sending"}
          className="btn-primary ml-auto disabled:cursor-default disabled:opacity-60"
        >
          {status === "sending" ? t.sending : t.send}
        </button>
      </div>
    </form>
  );
}
