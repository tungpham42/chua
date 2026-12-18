// Tiếng mõ (mộc ngư) tổng hợp bằng Web Audio, theo kiểu tiếng "cốc" khô, gọn, đanh như mõ thật:
//  - "cốc": nhiễu gõ cực ngắn qua bandpass (đầu dùi chạm gỗ)
//  - thân gỗ: các mode cộng hưởng phi điều hòa, tắt rất nhanh, cao độ rơi mạnh lúc đầu
//  - hốc rỗng: một cộng hưởng trầm ngắn, tạo cảm giác "rỗng" của khối gỗ (không vang dài)
//  - không gian: reverb phòng nhỏ, rất nhẹ — để mỗi nhịp gõ liên tục vẫn rõ từng tiếng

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
      const k = 0.6 - 0.45 * (i / len);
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
    comp.threshold.value = -16;
    comp.knee.value = 12;
    comp.ratio.value = 5;
    comp.attack.value = 0.001;
    comp.release.value = 0.12;
    const master = ctx.createGain();
    master.gain.value = 1;
    master.connect(comp);
    comp.connect(ctx.destination);

    const dry = ctx.createGain();
    dry.gain.value = 1;
    dry.connect(master);

    // phòng nhỏ: đuôi ngắn, chỉ đủ "ấm" chứ không kéo dài tiếng
    const conv = ctx.createConvolver();
    conv.buffer = makeImpulse(ctx, 0.5, 3.4);
    const wet = ctx.createGain();
    wet.gain.value = 0.14;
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

// Tỉ lệ phi điều hòa của một khối gỗ rỗng, tắt nhanh để ra tiếng "cốc" khô
const BODY: Mode[] = [
  { ratio: 1, gain: 1, decay: 0.16 },
  { ratio: 1.62, gain: 0.5, decay: 0.1 },
  { ratio: 2.4, gain: 0.3, decay: 0.065 },
  { ratio: 3.3, gain: 0.16, decay: 0.04 },
  { ratio: 4.6, gain: 0.08, decay: 0.025 },
];

/** Một tiếng gõ mõ. `strength` 0..1 (mặc định 1). Gọi trong cú click để trình duyệt cho phát âm thanh. */
export function knockWoodFish(strength = 1) {
  const g = getGraph();
  if (!g) return;
  const { ctx, dry, send, noise } = g;
  const t = ctx.currentTime + 0.004;
  const s = Math.max(0.2, Math.min(1, strength));

  // mỗi cú gõ hơi khác nhau một chút cho tự nhiên
  const f0 = 860 * (1 + (Math.random() - 0.5) * 0.03);
  const level = 0.3 * s * (0.92 + Math.random() * 0.16);

  const voice = ctx.createGain();
  voice.gain.value = level;
  voice.connect(dry);
  voice.connect(send);

  const stops: OscillatorNode[] = [];
  const tone = (freq: number, gain: number, decay: number, drop = 0.06, dropTime = 0.03) => {
    const osc = ctx.createOscillator();
    const env = ctx.createGain();
    osc.type = "sine";
    // gỗ vừa bị gõ căng hơn nên cao độ rơi nhanh lúc đầu, tạo chất "cốc"
    osc.frequency.setValueAtTime(freq * (1 + drop), t);
    osc.frequency.exponentialRampToValueAtTime(freq, t + dropTime);
    env.gain.setValueAtTime(0.0001, t);
    env.gain.linearRampToValueAtTime(gain, t + 0.001);
    env.gain.exponentialRampToValueAtTime(0.0001, t + decay);
    osc.connect(env);
    env.connect(voice);
    osc.start(t);
    osc.stop(t + decay + 0.05);
    stops.push(osc);
  };

  // thân gỗ: "cốc"
  for (const m of BODY) tone(f0 * m.ratio, m.gain, m.decay);

  // hốc rỗng: tiếng trầm ngắn, hơi "tròn" ở phần thân
  tone(f0 * 0.5, 0.8, 0.2, 0.1, 0.04);
  tone(f0 * 0.502, 0.35, 0.26, 0.1, 0.04);

  // tiếng dùi chạm gỗ: nhiễu cực ngắn, sáng
  const src = ctx.createBufferSource();
  src.buffer = noise;
  const bp = ctx.createBiquadFilter();
  bp.type = "bandpass";
  bp.frequency.value = 3200 * (1 + (Math.random() - 0.5) * 0.2);
  bp.Q.value = 0.9;
  const ne = ctx.createGain();
  ne.gain.setValueAtTime(0.0001, t);
  ne.gain.linearRampToValueAtTime(0.8, t + 0.0006);
  ne.gain.exponentialRampToValueAtTime(0.0001, t + 0.014);
  src.connect(bp);
  bp.connect(ne);
  ne.connect(voice);
  src.start(t);
  src.stop(t + 0.04);

  const last = stops[stops.length - 1];
  last.onended = () => voice.disconnect();
}
