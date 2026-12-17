// Tiếng mõ (mộc ngư) tổng hợp bằng Web Audio:
//  - "cộc": nhiễu gõ cực ngắn qua bandpass (tiếng dùi chạm gỗ)
//  - thân gỗ: các mode cộng hưởng phi điều hòa, tắt nhanh
//  - hốc rỗng: hai cộng hưởng trầm lệch nhẹ nhau, tắt chậm, tạo tiếng "vang" và nhịp phách
//  - không gian: reverb (impulse sinh ngẫu nhiên) như trong chánh điện

type Graph = { ctx: AudioContext; dry: GainNode; send: GainNode; noise: AudioBuffer };

let graph: Graph | null = null;

function makeImpulse(ctx: AudioContext, seconds: number, decay: number) {
  const len = Math.floor(ctx.sampleRate * seconds);
  const buf = ctx.createBuffer(2, len, ctx.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const d = buf.getChannelData(ch);
    let lp = 0;
    for (let i = 0; i < len; i++) {
      const env = Math.pow(1 - i / len, decay);
      // lọc thấp dần theo thời gian: đuôi vang ấm, không chói
      const k = 0.55 - 0.45 * (i / len);
      lp += k * ((Math.random() * 2 - 1) - lp);
      d[i] = lp * env;
    }
  }
  return buf;
}

function makeNoise(ctx: AudioContext, seconds: number) {
  const len = Math.floor(ctx.sampleRate * seconds);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  return buf;
}

function getGraph(): Graph | null {
  if (typeof window === "undefined") return null;
  if (!graph) {
    const AC: typeof AudioContext | undefined =
      window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return null;
    const ctx = new AC();

    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -14;
    comp.knee.value = 18;
    comp.ratio.value = 4;
    comp.attack.value = 0.002;
    comp.release.value = 0.2;
    const master = ctx.createGain();
    master.gain.value = 1;
    master.connect(comp);
    comp.connect(ctx.destination);

    const dry = ctx.createGain();
    dry.gain.value = 0.9;
    dry.connect(master);

    const conv = ctx.createConvolver();
    conv.buffer = makeImpulse(ctx, 2.2, 2.6);
    const wet = ctx.createGain();
    wet.gain.value = 0.55;
    const send = ctx.createGain();
    send.gain.value = 1;
    send.connect(conv);
    conv.connect(wet);
    wet.connect(master);

    graph = { ctx, dry, send, noise: makeNoise(ctx, 0.05) };
  }
  if (graph.ctx.state === "suspended") void graph.ctx.resume();
  return graph;
}

type Mode = { ratio: number; gain: number; decay: number };

// Tỉ lệ phi điều hòa của một khối gỗ rỗng
const BODY: Mode[] = [
  { ratio: 1, gain: 1, decay: 0.34 },
  { ratio: 1.58, gain: 0.55, decay: 0.22 },
  { ratio: 2.32, gain: 0.34, decay: 0.14 },
  { ratio: 3.17, gain: 0.2, decay: 0.08 },
  { ratio: 4.41, gain: 0.1, decay: 0.05 },
];

/** Một tiếng gõ mõ. `strength` 0..1 (mặc định 1). Gọi trong cú click để trình duyệt cho phát âm thanh. */
export function knockWoodFish(strength = 1) {
  const g = getGraph();
  if (!g) return;
  const { ctx, dry, send, noise } = g;
  const t = ctx.currentTime + 0.004;
  const s = Math.max(0.2, Math.min(1, strength));

  // mỗi cú gõ hơi khác nhau một chút cho tự nhiên
  const f0 = 640 * (1 + (Math.random() - 0.5) * 0.03);
  const level = 0.26 * s * (0.92 + Math.random() * 0.16);

  const voice = ctx.createGain();
  voice.gain.value = level;
  voice.connect(dry);
  voice.connect(send);

  const stops: OscillatorNode[] = [];
  const tone = (freq: number, gain: number, decay: number, drop = 0.03) => {
    const osc = ctx.createOscillator();
    const env = ctx.createGain();
    osc.type = "sine";
    // gỗ vừa bị gõ căng hơn nên cao độ rơi nhẹ lúc đầu
    osc.frequency.setValueAtTime(freq * (1 + drop), t);
    osc.frequency.exponentialRampToValueAtTime(freq, t + 0.045);
    env.gain.setValueAtTime(0.0001, t);
    env.gain.linearRampToValueAtTime(gain, t + 0.0015);
    env.gain.exponentialRampToValueAtTime(0.0001, t + decay);
    osc.connect(env);
    env.connect(voice);
    osc.start(t);
    osc.stop(t + decay + 0.05);
    stops.push(osc);
  };

  // thân gỗ: "tốc"
  for (const m of BODY) tone(f0 * m.ratio, m.gain, m.decay);

  // hốc rỗng: tiếng trầm "vang", hai tần số lệch nhẹ tạo phách
  tone(f0 * 0.5, 0.95, 0.75, 0.012);
  tone(f0 * 0.503, 0.55, 0.9, 0.012);
  tone(f0 * 0.25, 0.3, 0.6, 0.008);

  // tiếng dùi chạm gỗ: nhiễu cực ngắn
  const src = ctx.createBufferSource();
  src.buffer = noise;
  const bp = ctx.createBiquadFilter();
  bp.type = "bandpass";
  bp.frequency.value = 2400 * (1 + (Math.random() - 0.5) * 0.2);
  bp.Q.value = 1.1;
  const ne = ctx.createGain();
  ne.gain.setValueAtTime(0.0001, t);
  ne.gain.linearRampToValueAtTime(0.7, t + 0.0008);
  ne.gain.exponentialRampToValueAtTime(0.0001, t + 0.022);
  src.connect(bp);
  bp.connect(ne);
  ne.connect(voice);
  src.start(t);
  src.stop(t + 0.05);

  const last = stops[stops.length - 1];
  last.onended = () => voice.disconnect();
}
