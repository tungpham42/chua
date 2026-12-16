"use client";
import { useEffect, useState } from "react";
import { useAuth } from "./AuthProvider";
import { samples, type SampleKind } from "@/lib/samples";
import type { Locale } from "@/i18n/config";

type Labels = {
  pick: string;
  send: string;
  sending: string;
  sent: string;
  sendError: string;
  none: string;
};
type Status = "" | "sending" | "sent" | "sendError";

/** The only way for visitors to post: choose one of the offered sentences. */
export default function SamplePicker({
  kind,
  locale,
  t,
  send,
}: {
  kind: SampleKind;
  locale: Locale;
  t: Labels;
  send: (sampleId: string, token: string) => Promise<void>;
}) {
  const { getVisitorToken } = useAuth();
  const [hidden, setHidden] = useState<string[] | null>(null);
  const [chosen, setChosen] = useState("");
  const [status, setStatus] = useState<Status>("");

  useEffect(() => {
    fetch("/api/samples")
      .then((res) => (res.ok ? res.json() : Promise.reject()))
      .then((data) => setHidden(data.hidden))
      // If the list cannot be read, show everything: the server still refuses hidden samples.
      .catch(() => setHidden([]));
  }, []);

  if (!hidden) return null;
  const offered = samples[kind].filter((s) => !hidden.includes(s.id));
  if (!offered.length)
    return <p className="text-center text-mist/70">{t.none}</p>;

  async function submit(e: React.SyntheticEvent) {
    e.preventDefault();
    if (!chosen || status === "sending") return;
    setStatus("sending");
    try {
      await send(chosen, await getVisitorToken());
      setChosen("");
      setStatus("sent");
    } catch {
      setStatus("sendError");
    }
  }

  return (
    <form onSubmit={submit} className="text-left">
      <fieldset className="space-y-2">
        <legend className="mb-3 text-sm text-mist">{t.pick}</legend>
        {offered.map((s) => (
          <label
            key={s.id}
            className="font-display flex cursor-pointer items-center gap-3 rounded-3xl border border-jade/20 px-5 py-3 text-lg hover:border-jade/60 has-checked:border-lantern has-checked:bg-lantern/10"
          >
            <input
              type="radio"
              name={kind}
              value={s.id}
              checked={chosen === s.id}
              onChange={() => {
                setChosen(s.id);
                setStatus("");
              }}
              className="accent-lantern"
            />
            {s[locale]}
          </label>
        ))}
      </fieldset>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <p role="status" className="text-sm text-jade">
          {status && status !== "sending" && t[status]}
        </p>
        <button
          disabled={!chosen || status === "sending"}
          className="btn-primary ml-auto disabled:cursor-default disabled:opacity-60"
        >
          {status === "sending" ? t.sending : t.send}
        </button>
      </div>
    </form>
  );
}
