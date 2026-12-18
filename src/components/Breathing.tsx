"use client";
import { useEffect, useRef, useState } from "react";
import type { Dictionary } from "@/i18n/dictionaries";
import { breathPhase, stopBreath, unlockBreath } from "@/lib/breath";

const TOTAL = 3;
const phases = [
  { key: "in", seconds: 4, scale: 1 },
  { key: "hold", seconds: 7, scale: 1 },
  { key: "out", seconds: 8, scale: 0.55 },
] as const;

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
  const size = {
    // scale3d keeps the orb on its own GPU layer on iOS and Android.
    transform: `scale3d(${phase?.scale ?? 0.55}, ${phase?.scale ?? 0.55}, 1)`,
    WebkitTransform: `scale3d(${phase?.scale ?? 0.55}, ${phase?.scale ?? 0.55}, 1)`,
    transitionDuration: `${phase?.seconds ?? 2}s`,
  };

  return (
    <div className="mt-10 flex flex-col items-center">
      <div className="relative grid aspect-square w-[min(18rem,calc(100%_-_1.5rem))] place-items-center md:w-[min(20rem,calc(100%_-_1.5rem))]">
        <div
          aria-hidden
          className="absolute inset-0 rounded-full border border-gold/40"
        />
        <div aria-hidden className="breath-orb absolute inset-0" style={size} />
        {phase && (
          // A new key restarts the sweep, so each phase is exactly one lap.
          // The ring (with the mask) stays still; only the gradient inside
          // rotates, which keeps it on the GPU on phones.
          <div key={step} aria-hidden className="breath-ring">
            <div
              className="breath-sweep"
              style={{
                animationDuration: `${phase.seconds}s`,
                WebkitAnimationDuration: `${phase.seconds}s`,
              }}
            />
          </div>
        )}
        <p
          aria-live="polite"
          className="font-display relative max-w-[10rem] text-2xl leading-snug"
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
