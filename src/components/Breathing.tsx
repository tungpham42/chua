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

/** Bead centres on a circle of radius 94 in a 200 x 200 box. */
const BEAD_POS = Array.from({ length: BEADS }, (_, i) => {
  const a = (i / BEADS) * Math.PI * 2 - Math.PI / 2;
  return [100 + Math.cos(a) * 94, 100 + Math.sin(a) * 94] as const;
});

const BOX = 200;
/** Each bead fades over this long as the cursor reaches it. */
const FADE_MS = 300;
/** Stopping early clears the ring in this many seconds. */
const CLEAR_SECONDS = 1;
/** The whole session: 3 breaths of in + hold + out. The ring turns once over all of it. */
const SESSION_SECONDS = TOTAL * phases.reduce((sum, p) => sum + p.seconds, 0);

/** Dark and lit colours of a bead, blended in STEPS steps and prepared once so a frame allocates no strings. */
const STEPS = 24;
const DARK_FILL = [0x7a, 0x43, 0x1d];
const LIT_FILL = [0xff, 0xd6, 0x6a];
const DARK_STROKE = [0xc9, 0x97, 0x4f];
const LIT_STROKE = [0xb2, 0x7a, 0x1e];
const mix = (a: number[], b: number[], k: number) =>
  `rgb(${a.map((v, j) => Math.round(v + (b[j] - v) * k)).join(",")})`;
const FILLS = Array.from({ length: STEPS + 1 }, (_, n) =>
  mix(DARK_FILL, LIT_FILL, n / STEPS),
);
const STROKES = Array.from({ length: STEPS + 1 }, (_, n) =>
  mix(DARK_STROKE, LIT_STROKE, n / STEPS),
);

/**
 * Draws the string of beads on one canvas and animates it with requestAnimationFrame, working the colour of
 * every bead out from the clock. The old version gave 108 SVG circles a CSS fill transition each. Mobile
 * browsers repaint an SVG for every one of those on every frame, and they drop CSS transitions when battery
 * saver turns on "reduce motion" (the whole sweep then snapped at once). One canvas is a single cheap
 * repaint, and the timing comes from the clock, so it cannot drift or be skipped.
 *
 * The ring goes round exactly once per session: the beads light one after another at an even pace from the
 * first breath in to the last breath out, so each of the 3 breaths covers one third of the string
 * (36 of the 108 beads) and the last bead lights as the session ends.
 */
function createBeadEngine(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext("2d");
  const from = new Float32Array(BEADS); // each bead's level when the last sweep began
  let to = 0; // 1 lit, 0 dark
  let t0 = 0; // when the sweep began
  let dur = 1; // seconds the cursor takes to go once round the ring
  let raf = 0;
  let scale = 1;

  const levelAt = (i: number, now: number) => {
    const delay = (i / BEADS) * dur * 1000;
    const k = Math.min(1, Math.max(0, (now - t0 - delay) / FADE_MS));
    return from[i] + (to - from[i]) * (1 - (1 - k) * (1 - k)); // ease-out
  };

  /** Paint one frame. Returns true once every bead has arrived. */
  const paint = (now: number) => {
    if (!ctx) return true;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    ctx.lineWidth = 0.6;
    for (let i = 0; i < BEADS; i++) {
      const n = Math.round(levelAt(i, now) * STEPS);
      ctx.beginPath();
      ctx.arc(BEAD_POS[i][0], BEAD_POS[i][1], i === 0 ? 5 : 2.8, 0, Math.PI * 2);
      ctx.fillStyle = FILLS[n];
      ctx.strokeStyle = STROKES[n];
      ctx.fill();
      ctx.stroke();
    }
    return now >= t0 + ((BEADS - 1) / BEADS) * dur * 1000 + FADE_MS;
  };

  const frame = (now: number) => {
    raf = 0;
    if (!paint(now)) raf = requestAnimationFrame(frame);
  };
  const kick = () => {
    if (!raf) raf = requestAnimationFrame(frame);
  };

  return {
    /** Begin a session: clear the ring at once, then light the beads one by one, once round in `seconds`. */
    start(seconds: number) {
      from.fill(0);
      to = 1;
      t0 = performance.now();
      dur = seconds;
      kick();
    },
    /** Put the beads out one after another, from wherever they are now, in `seconds`. */
    clear(seconds: number) {
      if (to === 0) return;
      const now = performance.now();
      for (let i = 0; i < BEADS; i++) from[i] = levelAt(i, now);
      to = 0;
      t0 = now;
      dur = seconds;
      kick();
    },
    /** Match the backing store to the size on screen (sharp on retina, capped at 2x to spare phones). */
    resize() {
      const css = canvas.clientWidth;
      if (!css) return;
      const px = Math.round(css * Math.min(window.devicePixelRatio || 1, 2));
      if (canvas.width !== px) {
        canvas.width = px;
        canvas.height = px;
      }
      scale = px / BOX;
      paint(performance.now());
    },
    stop() {
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
    },
  };
}

/** The 3 breaths drawn as one lap of the string of beads: the beads light up one after another, at an even
 * pace, from the first breath in to the last breath out. React renders this only when the session starts or ends. */
const BeadRing = memo(function BeadRing({
  mode,
}: {
  mode: "idle" | "running" | "done";
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<ReturnType<typeof createBeadEngine> | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const engine = createBeadEngine(canvas);
    engineRef.current = engine;
    engine.resize();
    const ro =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(() => engine.resize())
        : null;
    ro?.observe(canvas);
    // Rotating a phone changes the pixel ratio and size; older WebViews have no ResizeObserver.
    window.addEventListener("resize", engine.resize);
    return () => {
      ro?.disconnect();
      window.removeEventListener("resize", engine.resize);
      engine.stop();
      engineRef.current = null;
    };
  }, []);

  useEffect(() => {
    const engine = engineRef.current;
    if (!engine) return;
    if (mode === "running") engine.start(SESSION_SECONDS);
    else if (mode === "idle") engine.clear(CLEAR_SECONDS);
    // "done": the ring has just finished its one lap and stays fully lit.
  }, [mode]);

  return (
    <>
      <canvas
        ref={canvasRef}
        aria-hidden
        className="pointer-events-none absolute inset-0 h-full w-full"
      />
      {/* the tassel hangs below the ring and never changes */}
      <svg
        aria-hidden
        viewBox="0 0 200 200"
        className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
      >
        <path d="M100 195 v7" stroke="#c9974f" strokeWidth="2" />
        <ellipse cx="100" cy="207" rx="4" ry="6" fill="#c8402f" />
      </svg>
    </>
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
  // One lap of the beads for the whole session: dark when idle, lighting up one by one while it runs
  // (across all 3 breaths), and all lit when it is done.
  const ringMode = running ? "running" : step >= end ? "done" : "idle";

  return (
    <div className="mt-10 flex flex-col items-center">
      <div className="relative grid aspect-square w-[min(18rem,calc(100%_-_1.5rem))] place-items-center md:w-[min(20rem,calc(100%_-_1.5rem))]">
        <BeadRing mode={ringMode} />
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
