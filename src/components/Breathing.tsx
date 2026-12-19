"use client";
import { memo, useEffect, useRef, useState } from "react";
import type { Dictionary } from "@/i18n/dictionaries";
import { breathPhase, stopBreath, unlockBreath } from "@/lib/breath";

const TOTAL = 3;
const phases = [
  { key: "in", seconds: 4, scale: 1 },
  { key: "hold", seconds: 7, scale: 1 },
  { key: "out", seconds: 8, scale: 0.55 },
] as const;

/** The string of beads is the same 108 as in the recitation room. */
const BEADS = 108;

/** Bead centres on a circle of radius 94 in a 200 x 200 box. Rounded so server and client markup match exactly. */
const BEAD_POS = Array.from({ length: BEADS }, (_, i) => {
  const a = (i / BEADS) * Math.PI * 2 - Math.PI / 2;
  return [
    Number((100 + Math.cos(a) * 94).toFixed(2)),
    Number((100 + Math.sin(a) * 94).toFixed(2)),
  ] as const;
});

/**
 * The breath, drawn as a string of beads: they light up one after another while breathing in, stay lit
 * while holding, and go out one after another while breathing out. Only a CSS fill transition runs (with a
 * delay per bead), so React renders this once per phase, not once per frame, which keeps phones smooth.
 */
const BeadRing = memo(function BeadRing({
  lit,
  seconds,
}: {
  lit: boolean;
  seconds: number;
}) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 200 200"
      className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
    >
      {BEAD_POS.map(([x, y], i) => (
        <circle
          key={i}
          cx={x}
          cy={y}
          r={i === 0 ? 5 : 2.8}
          strokeWidth=".6"
          className="breath-bead"
          data-lit={lit}
          style={{
            // spread over 90% of the phase so the last bead is done just before the next one starts
            transitionDelay: `${((i / BEADS) * seconds * 0.9).toFixed(2)}s`,
          }}
        />
      ))}
      <path d="M100 195 v7" stroke="#c9974f" strokeWidth="2" />
      <ellipse cx="100" cy="207" rx="4" ry="6" fill="#c8402f" />
    </svg>
  );
});

export default function Breathing({
  t,
  onBreath,
}: {
  t: Dictionary["zen"];
  onBreath?: (level: number | null) => void;
}) {
  // Step counts phases from the start: -1 is idle, TOTAL * phases.length is finished.
  const [step, setStep] = useState(-1);
  const [sound, setSound] = useState(true);
  const end = TOTAL * phases.length;
  const running = step >= 0 && step < end;
  const phase = running ? phases[step % phases.length] : null;

  useEffect(() => {
    if (!phase) return;
    const id = setTimeout(() => setStep((s) => s + 1), phase.seconds * 1000);
    return () => clearTimeout(id);
  }, [step, phase]);

  // Tell the novice beside the visitor how full the breath is: 0 empty, 1 full.
  // Kept in a ref so an inline callback from the parent never re-fires this.
  const onBreathRef = useRef(onBreath);
  useEffect(() => {
    onBreathRef.current = onBreath;
  });
  useEffect(() => {
    onBreathRef.current?.(phase ? phase.scale : null);
  }, [phase]);
  useEffect(() => () => onBreathRef.current?.(null), []);

  // Phones throttle timers and suspend audio when the tab is hidden or the
  // screen locks, which would leave the visuals and sound out of step. End the
  // session instead of letting it drift.
  useEffect(() => {
    const onHide = () => {
      if (document.hidden) setStep((s) => (s >= 0 && s < end ? -1 : s));
    };
    document.addEventListener("visibilitychange", onHide);
    return () => document.removeEventListener("visibilitychange", onHide);
  }, [end]);

  // Keep the screen awake during a session so it doesn't dim and cut the audio.
  useEffect(() => {
    if (!running || !("wakeLock" in navigator)) return;
    let lock: WakeLockSentinel | null = null;
    let cancelled = false;
    navigator.wakeLock
      .request("screen")
      .then((l) => {
        if (cancelled) void l.release();
        else lock = l;
      })
      .catch(() => {});
    return () => {
      cancelled = true;
      void lock?.release().catch(() => {});
    };
  }, [running]);

  // Breathe in, hold and breathe out each get their own soft sound.
  useEffect(() => {
    if (!sound || !phase) {
      stopBreath();
      return;
    }
    breathPhase(phase.key, phase.seconds);
  }, [phase, sound]);

  useEffect(() => stopBreath, []);

  const word = phase ? t[phase.key] : step >= end ? t.done : t.ready;
  // Beads are lit while breathing in and holding, dark while breathing out and when idle, and all lit when
  // the session is done. Idle and done use a short sweep so stopping clears the beads quickly.
  const lit = phase ? phase.key !== "out" : step >= end;
  const sweepSeconds = phase?.seconds ?? (step >= end ? 2 : 1);

  return (
    <div className="mt-10 flex flex-col items-center">
      <div className="relative grid aspect-square w-[min(18rem,calc(100%_-_1.5rem))] place-items-center md:w-[min(20rem,calc(100%_-_1.5rem))]">
        <BeadRing lit={lit} seconds={sweepSeconds} />
        <p
          aria-live="polite"
          className="font-display relative max-w-[9rem] text-balance text-2xl leading-snug"
        >
          {word}
        </p>
      </div>
      <p className="mt-4 h-7 text-sm text-jade">
        {running &&
          t.count
            .replace("{n}", String(Math.floor(step / phases.length) + 1))
            .replace("{total}", String(TOTAL))}
      </p>
      <div className="mt-2 flex flex-wrap justify-center gap-2 px-3">
        <button
          type="button"
          onClick={() => {
            unlockBreath();
            setStep(running ? -1 : 0);
          }}
          className="btn-ghost touch-manipulation select-none [-webkit-tap-highlight-color:transparent]"
        >
          {running ? t.stop : t.start}
        </button>
        <button
          type="button"
          aria-pressed={sound}
          onClick={() => {
            unlockBreath();
            setSound((on) => !on);
          }}
          className="btn-ghost touch-manipulation select-none [-webkit-tap-highlight-color:transparent]"
        >
          {sound ? t.soundOff : t.soundOn}
        </button>
      </div>
    </div>
  );
}
