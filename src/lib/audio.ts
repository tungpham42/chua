// One shared Web Audio context for every sound on the site (bell, wooden fish, breathing).
//
// Mobile browsers keep a context silent until it is started inside a real tap, and iOS is stricter still:
//  - the context must be resumed from a touch/click handler (not after an `await`, a timer or a fetch),
//  - something must actually play inside that tap (a silent sample is enough),
//  - the page must declare itself as "playback" audio, or the ringer switch mutes it,
//  - after a call or the app being backgrounded the context becomes "interrupted" (not just "suspended").
// So the context is created once, unlocked by the first touch anywhere on the page, and sounds that are
// requested while it is still waking up are held back until it is running.

type WebkitWindow = Window & { webkitAudioContext?: typeof AudioContext };

/** A sound requested longer ago than this is dropped, so a late unlock does not play a burst of old sounds. */
const MAX_WAIT_MS = 1500;
const GESTURES = ["touchstart", "touchend", "pointerdown", "mousedown", "click", "keydown"] as const;

let ctx: AudioContext | null = null;
let primed = false;
let listening = false;

function declarePlayback() {
  try {
    const session = (navigator as unknown as { audioSession?: { type: string } }).audioSession;
    if (session) session.type = "playback";
  } catch {
    /* not supported */
  }
}

/** The shared context, created on first use. Null on the server or in a browser without Web Audio. */
export function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!ctx) {
    const Ctor = window.AudioContext ?? (window as WebkitWindow).webkitAudioContext;
    if (!Ctor) return null;
    declarePlayback();
    try {
      ctx = new Ctor();
    } catch {
      return null;
    }
  }
  return ctx;
}

/** Resume a suspended or (iOS) "interrupted" context; never throws. */
export function wake(c: AudioContext) {
  if (c.state !== "running") c.resume().catch(() => {});
}

/** Call from a tap or key press (the page also does this itself on the first touch). */
export function unlockAudio() {
  const c = getAudioContext();
  if (!c) return;
  wake(c);
  if (primed) return;
  // iOS only treats the context as unlocked once something has played inside the gesture.
  try {
    const src = c.createBufferSource();
    src.buffer = c.createBuffer(1, 1, c.sampleRate);
    src.connect(c.destination);
    src.start(0);
    primed = true;
  } catch {
    /* try again on the next tap */
  }
}

/**
 * Run `play` as soon as the context is running. Scheduling against a context that is still waking up
 * loses the first hit on mobile, so wait for `resume()` first. Call this from the tap handler itself.
 */
export function playWhenReady(play: (c: AudioContext) => void) {
  const c = getAudioContext();
  if (!c) return;
  unlockAudio();
  if (c.state === "running") {
    play(c);
    return;
  }
  const asked = Date.now();
  c.resume()
    .then(() => {
      if (Date.now() - asked <= MAX_WAIT_MS) play(c);
    })
    .catch(() => {});
}

function onGesture() {
  unlockAudio();
}

function onVisible() {
  if (document.visibilityState === "visible" && ctx) wake(ctx);
}

/** Unlock audio on the first touch anywhere, so sounds that fire later (after a fetch, a timer...) still play. */
function listen() {
  if (listening || typeof window === "undefined") return;
  listening = true;
  for (const type of GESTURES) window.addEventListener(type, onGesture, { passive: true, capture: true });
  document.addEventListener("visibilitychange", onVisible);
  window.addEventListener("pageshow", onVisible);
}

listen();
