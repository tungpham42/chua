"use client";
import { createContext, useContext, useEffect, useState } from "react";
import {
  onAuthStateChanged,
  signInAnonymously,
  type User,
} from "firebase/auth";
import { auth } from "@/lib/firebase";

type Ctx = {
  user: User | null;
  loading: boolean;
  getVisitorToken: () => Promise<string>;
};
const AuthCtx = createContext<Ctx>({
  user: null,
  loading: true,
  getVisitorToken: async () => "",
});
export const useAuth = () => useContext(AuthCtx);

/** Signs the visitor in anonymously the first time they post, then reuses that account. */
async function getVisitorToken() {
  await auth.authStateReady();
  const user = auth.currentUser ?? (await signInAnonymously(auth)).user;
  return user.getIdToken();
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  useEffect(
    () =>
      onAuthStateChanged(auth, (u) => {
        setUser(u);
        setLoading(false);
      }),
    [],
  );
  return (
    <AuthCtx.Provider value={{ user, loading, getVisitorToken }}>
      {children}
    </AuthCtx.Provider>
  );
}
