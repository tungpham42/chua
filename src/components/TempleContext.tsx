"use client";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { ringBell } from "@/lib/bell";
import type { Deity } from "@/lib/deities";

const BURN_MS = 60_000;

type Ctx = {
  /** The statue the visitor is facing, shared by the main hall and the memorial corner. */
  deity: Deity;
  setDeity: (d: Deity) => void;
  /** When each stick of incense burns out, per statue. */
  lit: Partial<Record<Deity, number>>;
  offerIncense: () => void;
  /** Names of people who recently left a word here: each is shown as a novice in the courtyard. */
  guests: string[];
  /** Bumped whenever the visitor does something a novice should react to (a bow, a bell). */
  bows: number;
  bow: () => void;
};

const TempleCtx = createContext<Ctx | null>(null);
export function useTemple() {
  const ctx = useContext(TempleCtx);
  if (!ctx) throw new Error("useTemple must be used inside <TempleProvider>");
  return ctx;
}

export function TempleProvider({ children }: { children: React.ReactNode }) {
  const [deity, setDeity] = useState<Deity>("thich-ca");
  const [lit, setLit] = useState<Partial<Record<Deity, number>>>({});
  const [guests, setGuests] = useState<string[]>([]);
  const [bows, setBows] = useState(0);

  // Each stick of incense burns for a minute.
  useEffect(() => {
    const ends = Object.values(lit);
    if (!ends.length) return;
    const id = setTimeout(
      () =>
        setLit((l) =>
          Object.fromEntries(
            Object.entries(l).filter(([, end]) => end > Date.now()),
          ),
        ),
      Math.max(0, Math.min(...ends) - Date.now()) + 50,
    );
    return () => clearTimeout(id);
  }, [lit]);

  // Recent authors become the novices standing in the courtyard.
  useEffect(() => {
    let stale = false;
    fetch("/api/reflections")
      .then((res) => (res.ok ? res.json() : Promise.reject()))
      .then((items: { author: string }[]) => {
        if (stale) return;
        const names = [...new Set(items.map((i) => i.author))].slice(0, 4);
        setGuests(names);
      })
      .catch(() => {});
    return () => {
      stale = true;
    };
  }, []);

  const offerIncense = useCallback(() => {
    ringBell();
    setLit((l) => ({ ...l, [deity]: Date.now() + BURN_MS }));
    setBows((n) => n + 1);
  }, [deity]);
  const bow = useCallback(() => setBows((n) => n + 1), []);

  const value = useMemo(
    () => ({ deity, setDeity, lit, offerIncense, guests, bows, bow }),
    [deity, lit, offerIncense, guests, bows, bow],
  );
  return <TempleCtx.Provider value={value}>{children}</TempleCtx.Provider>;
}
