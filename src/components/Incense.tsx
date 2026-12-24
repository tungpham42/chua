"use client";
import { useId, useRef } from "react";
import styles from "./Incense.module.css";
import { SCENE_H, SCENE_TOP, SCENE_W } from "@/lib/incense-canvas";
import { useIncenseCanvas } from "./useIncenseCanvas";

/** The incense burner, itself the button that offers incense. It glows, smokes and burns down while lit. */
export default function Incense({
  endsAt,
  onOffer,
  label,
  burningLabel,
}: {
  /** When the burning sticks go out; undefined while unlit. */
  endsAt?: number;
  onOffer: () => void;
  label: string;
  burningLabel: string;
}) {
  const bronze = `${useId()}-bronze`;
  const canvas = useRef<HTMLCanvasElement>(null);
  const smoke = useRef<HTMLCanvasElement>(null);
  useIncenseCanvas(canvas, smoke, endsAt);
  const lit = endsAt !== undefined;

  function offer() {
    // A short buzz where the device allows it (Android); iOS ignores this.
    navigator.vibrate?.(20);
    onOffer();
  }

  return (
    <button
      type="button"
      onClick={offer}
      disabled={lit}
      data-lit={lit || undefined}
      className={styles.altar}
    >
      <span aria-hidden className={styles.scene}>
        <span className={styles.halo} />
        <canvas ref={canvas} className={styles.layer} />
        {/* The burner stands in front of the sticks: feet, bowl, rim and the lotus on its belly. */}
        <svg viewBox={`0 ${SCENE_TOP} ${SCENE_W} ${SCENE_H}`} className={styles.layer}>
          <defs>
            <linearGradient id={bronze} x1="0" x2="1">
              <stop offset="0" stopColor="#7a4f17" />
              <stop offset=".35" stopColor="#f6cf72" />
              <stop offset=".6" stopColor="#c58c2e" />
              <stop offset="1" stopColor="#6b4212" />
            </linearGradient>
          </defs>
          <ellipse cx="100" cy="256" rx="74" ry="7" fill="#000" opacity=".3" />
          <g transform="translate(0 36)" fill={`url(#${bronze})`}>
            <path d="M66 200l-10 18h16l6-14zM134 200l10 18h-16l-6-14zM92 208h16l-3 13H95z" />
            <path d="M48 164h104c0 30-22 48-52 48s-52-18-52-48z" />
            <path d="M48 168c-16-2-18 22 6 22M152 168c16-2 18 22-6 22" fill="none" stroke={`url(#${bronze})`} strokeWidth="6" strokeLinecap="round" />
            <rect x="40" y="156" width="120" height="12" rx="6" />
            <rect x="48" y="158" width="104" height="2" rx="1" fill="#fff1b8" opacity=".7" />
            <g fill="#ffe08a" stroke="#8a5d12" strokeWidth=".8">
              <path d="M100 196c-18 2-30-6-34-17 14-1 26 5 34 17zM100 196c18 2 30-6 34-17-14-1-26 5-34 17z" />
              <path d="M100 196c-14-5-19-14-17-24 10 4 16 13 17 24zM100 196c14-5 19-14 17-24-10 4-16 13-17 24z" />
              <path d="M100 197c-9-9-9-19 0-28 9 9 9 19 0 28z" />
            </g>
          </g>
        </svg>
        {/* The smoke drifts in front of everything. */}
        <canvas ref={smoke} className={styles.layer} />
        {/* Keyed by the burn's end, so that each offering sends out one ring of light. */}
        {lit && <span key={endsAt} className={styles.burst} />}
      </span>
      <span className={styles.label}>
        <span aria-live="polite">{lit ? burningLabel : label}</span>
        {/* The time left to burn, drawn as a line that shortens. */}
        <span aria-hidden data-remaining className={styles.remaining} />
      </span>
    </button>
  );
}
