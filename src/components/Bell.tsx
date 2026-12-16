"use client";
import { useState } from "react";
import { ringBell } from "@/lib/bell";

export default function Bell({ label, hint }: { label: string; hint: string }) {
  const [rings, setRings] = useState(0);

  function ring() {
    ringBell();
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
