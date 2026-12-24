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
import { isDeity, type Deity } from "@/lib/deities";

export const BURN_MS = 60_000;

/** The statue the visitor faces is remembered in this browser, so that a refresh keeps it. */
const DEITY_KEY = "temple:deity";
const rememberDeity = (deity: Deity) => {
  try {
    localStorage.setItem(DEITY_KEY, deity);
  } catch {}
};
const rememberedDeity = (): Deity | null => {
  try {
    const deity = localStorage.getItem(DEITY_KEY);
    return isDeity(deity) ? deity : null;
  } catch {
    return null;
  }
};

type Ctx = {
  /** The statue the visitor is facing, shared by the main hall and the memorial corner. */
  deity: Deity;
  setDeity: (d: Deity) => void;
  /** When each stick of incense burns out, per statue. */
  lit: Partial<Record<Deity, number>>;
  offerIncense: () => void;
  /** Bumped whenever the visitor does something a novice should react to (a bow, a bell). */
  bows: number;
  bow: () => void;
  /** Recitations counted for each statue, kept while the visitor walks between pages. */
  counts: Partial<Record<Deity, number>>;
  setCounts: React.Dispatch<React.SetStateAction<Partial<Record<Deity, number>>>>;
};

const TempleCtx = createContext<Ctx | null>(null);
export function useTemple() {
  const ctx = useContext(TempleCtx);
  if (!ctx) throw new Error("useTemple must be used inside <TempleProvider>");
  return ctx;
}

export function TempleProvider({ children }: { children: React.ReactNode }) {
  const [deity, setDeityState] = useState<Deity>("thich-ca");
  const setDeity = useCallback((d: Deity) => {
    setDeityState(d);
    rememberDeity(d);
  }, []);
  // Read after mounting, not in the initial state, so that the server's page and the first render agree.
  useEffect(() => {
    const saved = rememberedDeity();
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (saved) setDeityState(saved);
  }, []);
  const [lit, setLit] = useState<Partial<Record<Deity, number>>>({});
  const [bows, setBows] = useState(0);
  const [counts, setCounts] = useState<Partial<Record<Deity, number>>>({});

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

  const offerIncense = useCallback(() => {
    ringBell();
    setLit((l) => ({ ...l, [deity]: Date.now() + BURN_MS }));
    setBows((n) => n + 1);
  }, [deity]);
  const bow = useCallback(() => setBows((n) => n + 1), []);

  const value = useMemo(
    () => ({ deity, setDeity, lit, offerIncense, bows, bow, counts, setCounts }),
    [deity, setDeity, lit, offerIncense, bows, bow, counts],
  );
  return <TempleCtx.Provider value={value}>{children}</TempleCtx.Provider>;
}
