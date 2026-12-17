"use client";
import { useEffect, useState } from "react";
import {
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from "firebase/auth";
import { isFamily } from "@/lib/family";
import { familyAuth } from "@/lib/firebase";
import type { Dictionary } from "@/i18n/dictionaries";

const google = new GoogleAuthProvider();
// Always show the account chooser, so that someone on the wrong account can switch.
google.setCustomParameters({ prompt: "select_account" });

/** Shows its children only to a signed-in family member. */
export default function FamilyGate({
  title,
  t,
  children,
}: {
  title: string;
  t: Dictionary["family"];
  children: React.ReactNode;
}) {
  // undefined until Firebase has restored any earlier sign-in.
  const [user, setUser] = useState<User | null>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => onAuthStateChanged(familyAuth, setUser), []);

  async function login() {
    setBusy(true);
    setError("");
    try {
      await signInWithPopup(familyAuth, google);
    } catch (e) {
      const { code } = e as { code?: string };
      // Closing the window is a choice, not an error.
      if (
        code !== "auth/popup-closed-by-user" &&
        code !== "auth/cancelled-popup-request"
      )
        setError(
          code === "auth/popup-blocked" ? t.popupBlocked : `${t.error} [${code}]`,
        );
    }
    setBusy(false);
  }

  if (user && isFamily(user))
    return (
      <>
        {children}
        <div className="bg-wood-dark px-5 pt-4 text-center text-sm text-cream">
          <span className="mr-3 break-all">{user.email}</span>
          <button
            type="button"
            onClick={() => signOut(familyAuth)}
            className="cursor-pointer underline"
          >
            {t.signOut}
          </button>
        </div>
      </>
    );

  return (
    <section className="room room-memorial">
      <div className="mx-auto max-w-md px-4 text-center">
        <div className="paper !text-center text-wood-dark">
          <h1 className="heading">{title}</h1>
          {user === undefined ? (
            <p role="status" className="lede">
              {t.loading}
            </p>
          ) : (
            <>
              <p className="lede">
                {user
                  ? t.notAllowed.replace("{email}", user.email ?? "")
                  : t.body}
              </p>
              <button
                type="button"
                onClick={login}
                disabled={busy}
                className="btn-primary mt-4 disabled:opacity-60"
              >
                {t.signIn}
              </button>
              {user && (
                <button
                  type="button"
                  onClick={() => signOut(familyAuth)}
                  className="btn-ghost mt-3"
                >
                  {t.signOut}
                </button>
              )}
              <p role="alert" className="mt-2 min-h-6 text-sm text-gold-dark">
                {error}
              </p>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
