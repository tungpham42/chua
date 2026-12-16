"use client";
import { useCallback, useEffect, useState } from "react";
import { useAuth } from "./AuthProvider";

type Reflection = { id: string; text: string; author: string; imageUrl?: string };

export default function Reflections() {
  const { user, loading, signIn, logOut } = useAuth();
  const [items, setItems] = useState<Reflection[]>([]);
  const [text, setText] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [status, setStatus] = useState("");

  const load = useCallback(async () => {
    const res = await fetch("/api/reflections");
    if (res.ok) setItems(await res.json());
  }, []);
  useEffect(() => { load(); }, [load]);

  async function uploadImage(token: string): Promise<string | undefined> {
    if (!file) return;
    const sig = await (await fetch("/api/upload-signature", { method: "POST", headers: { Authorization: `Bearer ${token}` } })).json();
    const body = new FormData();
    body.append("file", file);
    body.append("api_key", sig.apiKey);
    body.append("timestamp", String(sig.timestamp));
    body.append("signature", sig.signature);
    body.append("folder", sig.folder);
    const up = await fetch(`https://api.cloudinary.com/v1_1/${sig.cloudName}/image/upload`, { method: "POST", body });
    return (await up.json()).secure_url;
  }

  async function submit(e: React.SyntheticEvent) {
    e.preventDefault();
    if (!user || !text.trim()) return;
    setStatus("Sharing…");
    try {
      const token = await user.getIdToken();
      const imageUrl = await uploadImage(token);
      const res = await fetch("/api/reflections", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ text, imageUrl }),
      });
      if (!res.ok) throw new Error();
      setText(""); setFile(null); setStatus("Shared."); load();
    } catch { setStatus("Could not share your reflection. Check your connection and try again."); }
  }

  return (
    <div className="mx-auto max-w-2xl">
      {!loading && !user && (
        <button onClick={signIn} className="rounded-full border border-lantern px-6 py-2 text-lantern transition hover:bg-lantern hover:text-night">Sign in with Google to share</button>
      )}
      {user && (
        <form onSubmit={submit} className="space-y-3">
          <label htmlFor="reflection" className="sr-only">Your reflection</label>
          <textarea id="reflection" value={text} onChange={(e) => setText(e.target.value)} maxLength={500} rows={3}
            placeholder="What is quiet in you today?" className="w-full rounded-xl border border-jade/30 bg-dusk/60 p-4 placeholder:text-mist/50" />
          <div className="flex flex-wrap items-center justify-between gap-3">
            <input type="file" accept="image/*" onChange={(e) => setFile(e.target.files?.[0] ?? null)} className="text-sm text-mist" aria-label="Add a photo" />
            <div className="flex gap-3">
              <button type="button" onClick={logOut} className="px-4 py-2 text-mist/70 hover:text-moon">Sign out</button>
              <button className="rounded-full bg-lantern px-6 py-2 font-semibold text-night">Share reflection</button>
            </div>
          </div>
          <p role="status" className="text-sm text-jade">{status}</p>
        </form>
      )}
      <ul className="mt-10 space-y-6">
        {items.length === 0 && <li className="text-center text-mist/70">No reflections yet. Be the first to leave one.</li>}
        {items.map((r) => (
          <li key={r.id} className="rounded-xl bg-dusk/50 p-5">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {r.imageUrl && <img src={r.imageUrl} alt="" className="mb-3 max-h-64 w-full rounded-lg object-cover" />}
            <p className="font-display text-lg">{r.text}</p>
            <p className="mt-2 text-sm text-jade">{r.author}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
