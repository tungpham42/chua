// Soft breathing sounds made with Web Audio: no audio files, no downloads.
// A breath is brown noise (warm, like air) shaped by a slow band-pass sweep and
// a gentle volume swell, with a faint low hum under it so it feels held, not hissy.
type Phase = "in" | "hold" | "out";

type Graph = { ctx: AudioContext; master: GainNode; noise: AudioBuffer };
type Voice = { amp: GainNode; sources: AudioScheduledSourceNode[] };

const LEVEL = 0.16; // overall loudness; kept low on purpose
let graph: Graph | null = null;
let voice: Voice | null = null;
let primed = false;

/** Resume a suspended or (iOS) "interrupted" context; never throws. */
function wake(ctx: AudioContext) {
  if (ctx.state !== "running") ctx.resume().catch(() => {});
}

function makeBrownNoise(ctx: AudioContext, seconds: number) {
  const len = Math.floor(ctx.sampleRate * seconds);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const d = buf.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i++) {
    last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02;
    d[i] = last * 3.5;
  }
  // Fade the loop edges so the loop point never clicks.
  const edge = Math.floor(ctx.sampleRate * 0.05);
  for (let i = 0; i < edge; i++) {
    const k = i / edge;
    d[i] *= k;
    d[len - 1 - i] *= k;
  }
  return buf;
}

function getGraph(): Graph | null {
  if (typeof window === "undefined") return null;
  if (!graph) {
    const AC: typeof AudioContext | undefined =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return null;
    // iOS Safari mutes Web Audio when the ringer switch is on silent, unless the
    // page declares itself as playback audio (Safari 16.4+; ignored elsewhere).
    try {
      const session = (
        navigator as unknown as { audioSession?: { type: string } }
      ).audioSession;
      if (session) session.type = "playback";
    } catch {
      /* not supported */
    }
    const ctx = new AC();
    const master = ctx.createGain();
    master.gain.value = LEVEL;
    master.connect(ctx.destination);
    graph = { ctx, master, noise: makeBrownNoise(ctx, 4) };
  }
  return graph;
}

/** Call from a click or key press: browsers only allow sound after one. */
export function unlockBreath() {
  const g = getGraph();
  if (!g) return;
  wake(g.ctx);
  if (primed) return;
  // iOS only treats the context as unlocked once something has played inside
  // the gesture, so play one silent sample.
  try {
    const src = g.ctx.createBufferSource();
    src.buffer = g.ctx.createBuffer(1, 1, g.ctx.sampleRate);
    src.connect(g.ctx.destination);
    src.start(0);
    primed = true;
  } catch {
    /* try again on the next tap */
  }
}

/** Fade the current breath away and release its nodes. */
export function stopBreath(fade = 0.4) {
  const g = graph;
  const v = voice;
  voice = null;
  if (!g || !v) return;
  const now = g.ctx.currentTime;
  v.amp.gain.cancelScheduledValues(now);
  v.amp.gain.setValueAtTime(v.amp.gain.value, now);
  v.amp.gain.linearRampToValueAtTime(0, now + fade);
  for (const s of v.sources) s.stop(now + fade + 0.05);
  window.setTimeout(() => v.amp.disconnect(), (fade + 0.2) * 1000);
}

/** Play one phase of the breath, lasting `seconds`. Hold is near-silent. */
export function breathPhase(phase: Phase, seconds: number) {
  const g = getGraph();
  if (!g) return;
  stopBreath(0.3);
  wake(g.ctx);
  const { ctx, master, noise } = g;
  const now = ctx.currentTime + 0.05;
  const end = now + seconds;

  const amp = ctx.createGain();
  amp.gain.setValueAtTime(0, now);
  amp.connect(master);

  const air = ctx.createBufferSource();
  air.buffer = noise;
  air.loop = true;
  const band = ctx.createBiquadFilter();
  band.type = "bandpass";
  band.Q.value = 0.6;
  const soft = ctx.createBiquadFilter();
  soft.type = "lowpass";
  soft.frequency.value = 1600;
  air.connect(band).connect(soft).connect(amp);

  const hum = ctx.createOscillator();
  const humAmp = ctx.createGain();
  hum.type = "sine";
  hum.frequency.value = 130;
  humAmp.gain.value = 0.05;
  hum.connect(humAmp).connect(amp);

  if (phase === "in") {
    // Air draws in: brighter and louder as the lungs fill.
    band.frequency.setValueAtTime(350, now);
    band.frequency.exponentialRampToValueAtTime(1000, end);
    amp.gain.linearRampToValueAtTime(0.9, now + seconds * 0.85);
    amp.gain.linearRampToValueAtTime(0.7, end);
  } else if (phase === "hold") {
    // Stillness: only a whisper of the hum.
    band.frequency.value = 600;
    amp.gain.linearRampToValueAtTime(0.12, now + 0.6);
    amp.gain.linearRampToValueAtTime(0.0, end);
  } else {
    // Air lets go: starts soft, drifts darker and slower, fades out.
    band.frequency.setValueAtTime(800, now);
    band.frequency.exponentialRampToValueAtTime(260, end);
    amp.gain.linearRampToValueAtTime(0.65, now + seconds * 0.12);
    amp.gain.linearRampToValueAtTime(0.0, end);
  }

  air.start(now);
  hum.start(now);
  const stopAt = end + 0.1;
  air.stop(stopAt);
  hum.stop(stopAt);
  voice = { amp, sources: [air, hum] };
}
