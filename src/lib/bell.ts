// A temple bell made with Web Audio: a low tone plus a few inharmonic partials.
const partials = [
  { ratio: 1, gain: 0.5, decay: 9 },
  { ratio: 1.004, gain: 0.3, decay: 9 }, // slight detune gives the slow "wah" beat
  { ratio: 2.0, gain: 0.18, decay: 6 },
  { ratio: 2.76, gain: 0.12, decay: 4 },
  { ratio: 5.4, gain: 0.04, decay: 2 },
];

let audio: AudioContext | null = null;

/** Call from a click or key press: browsers only allow sound after one. */
export function ringBell(pitch = 196) {
  const ctx = (audio ??= new AudioContext());
  ctx.resume();
  const now = ctx.currentTime;
  for (const p of partials) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.frequency.value = pitch * p.ratio;
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(p.gain * 0.5, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + p.decay);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + p.decay);
  }
}
