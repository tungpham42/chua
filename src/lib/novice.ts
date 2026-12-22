import type { Gender } from "./courtyard";

// How a novice boy and a novice girl differ, shared by the 3D stages and the hall's drawn cushions.
// A novice whose gender is not known keeps the plain dove-grey look.

/** Robes, each with the slightly deeper tone of its belt and front panel: blue-grey for boys, lotus rose for girls. */
export const GENDER_ROBES: Record<Gender, readonly (readonly [string, string])[]> = {
  male: [
    ["#a9bacd", "#8499b1"],
    ["#a2b8c3", "#7f98a6"],
    ["#b0b8d1", "#8c95b5"],
  ],
  female: [
    ["#e0b4bd", "#c78d9a"],
    ["#dfb3a6", "#c58e7e"],
    ["#d3b2cb", "#b68aac"],
  ],
};
export const HAIR = "#3b2a22";
export const RIBBON = "#d9607f";
