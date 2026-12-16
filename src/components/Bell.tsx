"use client";
import { useEffect, useRef, useState } from "react";

// A temple bell made with Web Audio: a low tone plus a few inharmonic partials.
const partials = [
  { ratio: 1, gain: 0.5, decay: 9 },
  { ratio: 1.004, gain: 0.3, decay: 9 }, // slight detune gives the slow "wah" beat
  { ratio: 2.0, gain: 0.18, decay: 6 },
  { ratio: 2.76, gain: 0.12, decay: 4 },
  { ratio: 5.4, gain: 0.04, decay: 2 },
];

export default function Bell({ label, hint }: { label: string; hint: string }) {
  const audio = useRef<AudioContext | null>(null);
  const [rings, setRings] = useState(0);
  useEffect(() => () => { audio.current?.close(); }, []);

  function ring() {
    const ctx = (audio.current ??= new AudioContext());
    ctx.resume();
    const now = ctx.currentTime;
    for (const p of partials) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.frequency.value = 196 * p.ratio;
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(p.gain * 0.5, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + p.decay);
      osc.connect(gain).connect(ctx.destination);
      osc.start(now);
      osc.stop(now + p.decay);
    }
    setRings((n) => n + 1);
  }

  return (
    <div className="mt-10 flex flex-col items-center">
      <button type="button" onClick={ring} aria-label={label} className="relative grid size-32 place-items-center rounded-full">
        {rings > 0 && [0, 1, 2].map((i) => (
          <span key={`${rings}-${i}`} aria-hidden className="bell-ring" style={{ animationDelay: `${i * 0.7}s` }} />
        ))}
        <svg viewBox="0 0 64 64" aria-hidden className="size-20 text-lantern">
          <path d="M32 6v7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          <path d="M20 46c0-20 2-32 12-32s12 12 12 32l5 7H15z" fill="currentColor" fillOpacity=".16" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
          <path d="M20 40h24M27 22v12M37 22v12" stroke="currentColor" strokeOpacity=".6" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      </button>
      <p className="mt-3 font-semibold text-lantern" aria-hidden>{label}</p>
      <p className="mt-1 text-sm text-mist/70">{hint}</p>
    </div>
  );
}
