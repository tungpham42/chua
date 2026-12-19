"use client";
import { useCallback, useEffect, useState } from "react";
import { signInWithEmailAndPassword, signOut } from "firebase/auth";
import { useAuth } from "./AuthProvider";
import AncestorManager from "./AncestorManager";
import SampleManager, { type AdminSample } from "./SampleManager";
import { ADMIN_EMAIL } from "@/lib/admin";
import type { Deity } from "@/lib/deities";
import { auth } from "@/lib/firebase";
import {
  postText,
  sampleKinds,
  type Sample,
  type SampleKind,
} from "@/lib/samples";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";

type Post = {
  id: string;
  text?: string;
  texts?: Sample;
  author: string;
  createdAt: number;
  imageUrl?: string;
  deity?: Deity;
};
type Posts = {
  reflections: Post[];
  prayers: Post[];
  samples: AdminSample[];
  hidden: string[];
};
type Props = {
  locale: Locale;
  t: Dictionary["admin"];
  ancestors: Dictionary["ancestors"];
  deityNames: Dictionary["hall"]["deities"];
  visitor: string;
};

export default function AdminPanel({
  locale,
  t,
  ancestors,
  deityNames,
  visitor,
}: Props) {
  const { user, loading } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [posts, setPosts] = useState<Posts | null>(null);
  // Only decides what to show: the server checks the token on every request.
  const isAdmin = user?.email === ADMIN_EMAIL;

  const request = useCallback(async (init?: RequestInit, path = "posts") => {
    const token = await auth.currentUser!.getIdToken();
    const res = await fetch(`/api/admin/${path}`, {
      ...init,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    });
    if (!res.ok) throw new Error(String(res.status));
    return res.json();
  }, []);

  const load = useCallback(async () => {
    try {
      setPosts(await request());
      setError("");
    } catch (e) {
      setError((e as Error).message === "403" ? t.forbidden : t.loadError);
    }
  }, [request, t]);

  useEffect(() => {
    if (isAdmin) load();
    else setPosts(null);
  }, [isAdmin, load]);

  async function login(e: React.SyntheticEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const { user } = await signInWithEmailAndPassword(
        auth,
        email.trim(),
        password,
      );
      // Only the admin account may use this panel.
      if (user.email !== ADMIN_EMAIL) {
        await signOut(auth);
        setError(t.signInError);
      } else {
        setPassword("");
      }
    } catch {
      setError(t.signInError);
    }
    setBusy(false);
  }

  async function remove({ id, deity }: Post) {
    if (!window.confirm(t.confirm)) return;
    try {
      await request({ method: "DELETE", body: JSON.stringify({ id, deity }) });
      await load();
    } catch {
      setError(t.removeError);
    }
  }

  async function offer(id: string, offered: boolean) {
    // Tick the box at once; reload from the server if saving fails.
    setPosts(
      (p) =>
        p && {
          ...p,
          hidden: offered
            ? p.hidden.filter((h) => h !== id)
            : [...p.hidden, id],
        },
    );
    try {
      await request(
        { method: "PUT", body: JSON.stringify({ id, offered }) },
        "samples",
      );
      setError("");
    } catch {
      await load();
      setError(t.saveError);
    }
  }

  async function add(kind: SampleKind, texts: Partial<Record<Locale, string>>) {
    try {
      await request(
        { method: "POST", body: JSON.stringify({ kind, texts }) },
        "samples",
      );
      await load();
      return true;
    } catch {
      setError(t.saveError);
      return false;
    }
  }

  async function removeSample(id: string) {
    if (!window.confirm(t.confirmSample)) return;
    try {
      await request(
        { method: "DELETE", body: JSON.stringify({ id }) },
        "samples",
      );
      await load();
    } catch {
      setError(t.saveError);
    }
  }

  if (loading) return <p className="mt-8 text-wood/70">{t.loading}</p>;

  if (!isAdmin)
    return (
      <form onSubmit={login} className="mt-8 max-w-sm space-y-3">
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          autoComplete="username"
          aria-label="Email"
          placeholder="Email"
          className="field"
        />
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          autoComplete="current-password"
          aria-label={t.password}
          placeholder={t.password}
          className="field"
        />
        <button disabled={busy} className="btn-primary disabled:opacity-60">
          {t.signIn}
        </button>
        <p role="alert" className="min-h-6 text-sm text-gold-dark">
          {error}
        </p>
      </form>
    );

  return (
    <div className="mt-8">
      <div className="flex items-center justify-between gap-4">
        <span className="text-sm text-leaf-dark">{ADMIN_EMAIL}</span>
        <button
          type="button"
          onClick={() => signOut(auth)}
          className="btn-ghost"
        >
          {t.signOut}
        </button>
      </div>
      <p role="alert" className="mt-3 min-h-6 text-sm text-gold-dark">
        {error}
      </p>
      <AncestorManager locale={locale} t={ancestors} request={request} />
      {!posts && !error && <p className="text-wood/70">{t.loading}</p>}
      {posts && (
        <section className="mt-4">
          <h2 className="font-display text-2xl">{t.samples}</h2>
          <p className="mt-1 text-sm text-wood/70">{t.samplesHint}</p>
          {sampleKinds.map((kind) => (
            <SampleManager
              key={kind}
              kind={kind}
              locale={locale}
              t={t}
              items={posts.samples.filter((s) => s.kind === kind)}
              hidden={posts.hidden}
              onOffer={offer}
              onAdd={add}
              onRemove={removeSample}
            />
          ))}
        </section>
      )}
      {posts &&
        (["reflections", "prayers"] as const).map((kind) => (
          <section key={kind} className="mt-8">
            <h2 className="font-display text-2xl">
              {t[kind]} ({posts[kind].length})
            </h2>
            {posts[kind].length === 0 && (
              <p className="mt-3 text-wood/70">{t.empty}</p>
            )}
            <ul className="mt-4 space-y-4">
              {posts[kind].map((p) => (
                <li
                  key={`${p.deity}-${p.id}`}
                  className="rounded-3xl bg-wood/5 p-5"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  {p.imageUrl && (
                    <img
                      src={p.imageUrl}
                      alt=""
                      className="mb-3 max-h-48 rounded-2xl"
                    />
                  )}
                  <p className="break-words">{postText(p, locale)}</p>
                  <div className="mt-2 flex flex-wrap items-center justify-between gap-3 text-sm">
                    <span className="text-leaf-dark">
                      {[
                        p.author === "A visitor" ? visitor : p.author,
                        p.deity && deityNames[p.deity].name,
                        new Date(p.createdAt).toLocaleString(locale),
                      ]
                        .filter(Boolean)
                        .join(" · ")}
                    </span>
                    <button
                      type="button"
                      onClick={() => remove(p)}
                      className="cursor-pointer rounded-full border border-gold/60 px-4 py-1 text-gold-dark hover:bg-gold hover:text-wood-dark"
                    >
                      {t.remove}
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        ))}
    </div>
  );
}
