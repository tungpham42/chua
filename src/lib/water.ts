import { playWhenReady } from "./audio";

/** Pitch of each drop and when it lands, in seconds after the ladle tips. */
const drops = [
  [0, 760],
  [0.1, 940],
  [0.19, 840],
  [0.33, 1060],
  [0.47, 900],
  [0.66, 780],
  [0.9, 980],
] as const;

/** Fragrant water poured from a ladle: a run of little drops, each a short sine that rises in pitch. Call from a click or key press. */
export function pourWater() {
  playWhenReady((ctx) => {
    const now = ctx.currentTime;
    for (const [delay, pitch] of drops) {
      const at = now + delay;
      const osc = ctx.createOscillator();
      const amp = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(pitch, at);
      osc.frequency.exponentialRampToValueAtTime(pitch * 1.8, at + 0.08);
      amp.gain.setValueAtTime(0.0001, at);
      amp.gain.exponentialRampToValueAtTime(0.14, at + 0.008);
      amp.gain.exponentialRampToValueAtTime(0.0001, at + 0.18);
      osc.connect(amp).connect(ctx.destination);
      osc.start(at);
      osc.stop(at + 0.2);
    }
  });
}
