"use client";
import { useCallback, useEffect, useState } from "react";
import SamplePicker from "./SamplePicker";
import { postText, type Sample } from "@/lib/samples";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";

type Reflection = {
  id: string;
  text?: string;
  texts?: Sample;
  author: string;
  imageUrl?: string;
};

export default function Reflections({
  locale,
  t,
}: {
  locale: Locale;
  t: Dictionary["reflect"];
}) {
  const [items, setItems] = useState<Reflection[]>([]);
  const [list, setList] = useState<"loading" | "ready" | "error">("loading");

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/reflections");
      if (!res.ok) throw new Error();
      setItems(await res.json());
      setList("ready");
    } catch {
      setList("error");
    }
  }, []);
  useEffect(() => {
    load();
  }, [load]);

  async function send(sampleIds: string[], token: string, name: string) {
    const res = await fetch("/api/reflections", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ sampleIds, name }),
    });
    if (!res.ok) throw new Error();
    load();
  }

  return (
    <div className="mx-auto max-w-2xl">
      <SamplePicker
        kind="reflections"
        locale={locale}
        t={t}
        send={send}
        multiple
      />
      <ul className="mt-8 space-y-6">
        {list !== "ready" && (
          <li className="text-wood/70">
            {list === "loading" ? t.loading : t.loadError}
          </li>
        )}
        {list === "ready" && items.length === 0 && (
          <li className="text-wood/70">{t.empty}</li>
        )}
        {items.map((r) => (
          <li key={r.id} className="rounded-3xl bg-wood/5 p-6 text-left">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {r.imageUrl && (
              <img
                src={r.imageUrl}
                alt=""
                className="mb-4 max-h-72 w-full rounded-2xl object-cover"
              />
            )}
            <p className="font-display text-xl break-words">
              {postText(r, locale)}
            </p>
            {/* "A visitor" is the placeholder the API stores for accounts without a name. */}
            <p className="mt-2 text-sm text-leaf-dark">
              {r.author === "A visitor" ? t.visitor : r.author}
            </p>
          </li>
        ))}
      </ul>
    </div>
  );
}
