"use client";
import { useParams } from "next/navigation";
import Icon from "./Icon";

/** The carved wooden board over the gate, repeated over every room. */
export function RoomSign({ title, body }: { title: string; body?: string }) {
  const { lang } = useParams<{ lang: string }>();
  return (
    <header className="room-head">
      <div className="room-sign">
        <Icon name="lotus" className="mx-auto size-9" />
        <h1 className="font-display text-3xl font-semibold uppercase tracking-wider md:text-4xl">{title}</h1>
        <p className="text-xs tracking-[0.3em]">BODHISARA</p>
        {lang === "vi" && <p className="mt-1 text-sm font-semibold tracking-[0.3em]">TÂM GIÁC</p>}
      </div>
      {body && <p className="room-lede">{body}</p>}
    </header>
  );
}

/** A window onto one corner of the gate's painting. */
export function Vignette({ art, className = "" }: { art: string; className?: string }) {
  return (
    <div aria-hidden className={`vignette ${className}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`/art/${art}.webp`} alt="" className="block h-full w-full object-cover" />
    </div>
  );
}

const blooms = [
  [30, 40, 1.2], [78, 22, 0.9], [62, 74, 1], [120, 48, 0.8], [22, 104, 0.8], [160, 18, 0.7],
] as const;

function Branch() {
  return (
    <svg viewBox="0 0 200 140" className="h-full w-full">
      <path d="M-5 5 C50 30 100 20 185 14 M20 14 C40 50 40 80 18 118 M60 24 C70 50 80 60 100 72" fill="none" stroke="#6b4426" strokeWidth="5" strokeLinecap="round" />
      {[[50, 46], [98, 26], [140, 30], [40, 90], [92, 66], [180, 26], [12, 66]].map(([x, y]) => (
        <ellipse key={`${x}-${y}`} cx={x} cy={y} rx="14" ry="7" fill="#5d8d54" transform={`rotate(${x % 70} ${x} ${y})`} />
      ))}
      {blooms.map(([x, y, s]) => (
        <g key={`${x}-${y}`} transform={`translate(${x} ${y}) scale(${s})`}>
          {[0, 72, 144, 216, 288].map((a) => (
            <ellipse key={a} cy="-10" rx="7" ry="11" fill="#f2a0bd" stroke="#d2698c" strokeWidth=".8" transform={`rotate(${a})`} />
          ))}
          <circle r="4" fill="#ffe08a" />
        </g>
      ))}
    </svg>
  );
}

/** Flowering branches leaning in from the top corners, as on the gate. */
export function Blossoms() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-32 md:h-44">
      <div className="absolute left-0 top-0 h-full w-44 md:w-64"><Branch /></div>
      <div className="absolute right-0 top-0 h-full w-44 -scale-x-100 md:w-64"><Branch /></div>
    </div>
  );
}
