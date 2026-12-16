"use client";
import { createContext, useContext, useEffect, useState } from "react";
import { onAuthStateChanged, signInWithPopup, signOut, type User } from "firebase/auth";
import { auth, googleProvider } from "@/lib/firebase";

type Ctx = { user: User | null; loading: boolean; signIn: () => Promise<void>; logOut: () => Promise<void> };
const AuthCtx = createContext<Ctx>({ user: null, loading: true, signIn: async () => {}, logOut: async () => {} });
export const useAuth = () => useContext(AuthCtx);

export function AuthProvider({ children, locale }: { children: React.ReactNode; locale: string }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => onAuthStateChanged(auth, (u) => { setUser(u); setLoading(false); }), []);
  // Show Google's sign-in window in the page language.
  const signIn = async () => { auth.languageCode = locale; await signInWithPopup(auth, googleProvider); };
  const logOut = () => signOut(auth);
  return <AuthCtx.Provider value={{ user, loading, signIn, logOut }}>{children}</AuthCtx.Provider>;
}
