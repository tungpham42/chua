"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { useAuth } from "./AuthProvider";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";

type Reflection = { id: string; text: string; author: string; imageUrl?: string };
type Status = "" | "sharing" | "shared" | "shareError" | "signInError";

export default function Reflections({ locale, t }: { locale: Locale; t: Dictionary["reflect"] }) {
  const { user, loading, signIn, logOut } = useAuth();
  const [items, setItems] = useState<Reflection[]>([]);
  const [list, setList] = useState<"loading" | "ready" | "error">("loading");
  const [text, setText] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [status, setStatus] = useState<Status>("");
  const fileInput = useRef<HTMLInputElement>(null);

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/reflections");
      if (!res.ok) throw new Error();
      setItems(await res.json());
      setList("ready");
    } catch { setList("error"); }
  }, []);
  useEffect(() => { load(); }, [load]);

  async function uploadImage(token: string): Promise<string | undefined> {
    if (!file) return;
    const signed = await fetch("/api/upload-signature", { method: "POST", headers: { Authorization: `Bearer ${token}` } });
    if (!signed.ok) throw new Error();
    const sig = await signed.json();
    const body = new FormData();
    body.append("file", file);
    body.append("api_key", sig.apiKey);
    body.append("timestamp", String(sig.timestamp));
    body.append("signature", sig.signature);
    body.append("folder", sig.folder);
    const up = await fetch(`https://api.cloudinary.com/v1_1/${sig.cloudName}/image/upload`, { method: "POST", body });
    if (!up.ok) throw new Error();
    return (await up.json()).secure_url;
  }

  async function handleSignIn() {
    setStatus("");
    try { await signIn(); }
    catch (e) {
      // Closing the Google window is a choice, not an error.
      const code = (e as { code?: string }).code;
      if (code !== "auth/popup-closed-by-user" && code !== "auth/cancelled-popup-request") setStatus("signInError");
    }
  }

  async function submit(e: React.SyntheticEvent) {
    e.preventDefault();
    if (!user || !text.trim() || status === "sharing") return;
    setStatus("sharing");
    try {
      const token = await user.getIdToken();
      const imageUrl = await uploadImage(token);
      const res = await fetch("/api/reflections", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ text, imageUrl }),
      });
      if (!res.ok) throw new Error();
      setText(""); setFile(null); setStatus("shared"); load();
      if (fileInput.current) fileInput.current.value = "";
    } catch { setStatus("shareError"); }
  }

  return (
    <div className="mx-auto max-w-2xl">
      {!loading && !user && (
        <button type="button" onClick={handleSignIn} className="btn-ghost">{t.signIn}</button>
      )}
      {user && (
        <form onSubmit={submit} className="space-y-3 text-left">
          <label htmlFor="reflection" className="sr-only">{t.label}</label>
          <textarea id="reflection" value={text} onChange={(e) => setText(e.target.value)} maxLength={500} rows={3}
            placeholder={t.placeholder} className="font-display w-full rounded-3xl border border-jade/25 bg-moon/5 p-5 text-lg placeholder:text-mist/50" />
          <div className="flex flex-wrap items-center justify-between gap-3">
            {/* A custom label, so the button text follows the page language, not the browser's. */}
            <label className="max-w-full cursor-pointer truncate rounded-full border border-moon/20 px-4 py-2 text-sm text-mist hover:border-jade focus-within:outline-2 focus-within:outline-lantern">
              <input ref={fileInput} type="file" accept="image/*" onChange={(e) => setFile(e.target.files?.[0] ?? null)} className="sr-only" />
              {file ? file.name : t.addPhoto}
            </label>
            <div className="flex gap-3">
              <button type="button" onClick={logOut} className="px-4 py-2 text-mist/70 hover:text-moon">{t.signOut}</button>
              <button disabled={status === "sharing"} className="btn-primary disabled:opacity-60">{t.share}</button>
            </div>
          </div>
        </form>
      )}
      <p role="status" className="mt-3 min-h-6 text-sm text-jade">{status && t[status]}</p>
      <ul className="mt-8 space-y-6">
        {list !== "ready" && <li className="text-mist/70">{list === "loading" ? t.loading : t.loadError}</li>}
        {list === "ready" && items.length === 0 && <li className="text-mist/70">{t.empty}</li>}
        {items.map((r) => (
          <li key={r.id} className="rounded-3xl bg-moon/5 p-6 text-left">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {r.imageUrl && <img src={r.imageUrl} alt="" className="mb-4 max-h-72 w-full rounded-2xl object-cover" />}
            <p lang="" className="font-display text-xl break-words">{r.text}</p>
            {/* "A visitor" is the placeholder the API stores for accounts without a name. */}
            <p className="mt-2 text-sm text-jade">{r.author === "A visitor" ? t.visitor : r.author}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
