import type { CSSProperties } from "react";

/** The painting's size in pixels; the effects below are placed as percentages of it. */
const W = 1672;
const H = 941;

/** Where the water falls: across the statue from above his halo, then into the basin. */
const FALL_FROM = 310;
const DROPS = [1166, 1177, 1188, 1199, 1210, 1171, 1205];
const RIPPLES = [0.5, 0.95, 1.4];

/**
 * The glow, the falling drops and the ripples of one ladle of water. Mount it with a new `key` for every pour
 * so the CSS animations start again; it has no state of its own and never takes a tap (pointer-events: none).
 */
export default function BathEffects() {
  return (
    <span aria-hidden className="bath-fx">
      <span className="bath-glow" />
      {DROPS.map((x, i) => (
        <span
          key={x}
          className="bath-drop"
          style={
            {
              left: `${(x / W) * 100}%`,
              top: `${(FALL_FROM / H) * 100}%`,
              animationDelay: `${i * 0.08}s`,
            } as CSSProperties
          }
        />
      ))}
      {RIPPLES.map((delay) => (
        <span key={delay} className="bath-ripple" style={{ animationDelay: `${delay}s` }} />
      ))}
    </span>
  );
}
