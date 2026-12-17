/** What the browser and the server share about the courtyard. */

/** A Pusher presence channel: its member list is exactly who is in the courtyard now. */
export const COURTYARD_CHANNEL = "presence-courtyard";
export const MOVE_EVENT = "move";

/** A place on the courtyard grounds: u runs left to right, v from the far edge to the near one, both 0 to 1. */
export type Spot = { u: number; v: number };
/** A spot and when its owner chose it, so that a late message never overrides a newer one. */
export type Move = Spot & { at: number };

export const clampSpot = ({ u, v }: Spot): Spot => ({
  u: Math.min(0.98, Math.max(0.02, u)),
  v: Math.min(1, Math.max(0, v)),
});

const names = [
  "Sen",
  "Trúc",
  "Mai",
  "Tùng",
  "Cúc",
  "Lan",
  "Đa",
  "Bồ Đề",
  "Mây",
  "Suối",
  "Trăng",
  "Gió",
  "Nắng",
  "Sương",
  "Hạc",
  "Nghê",
];

/** FNV-1a: a small, stable number from a Firebase uid. */
export function hashUid(uid: string) {
  let h = 2166136261;
  for (let i = 0; i < uid.length; i++)
    h = Math.imul(h ^ uid.charCodeAt(i), 16777619);
  return h >>> 0;
}

/** The anonymous username. It follows from the uid alone, so nobody can pick or borrow one. */
export function usernameFor(uid: string) {
  const h = hashUid(uid);
  return `${names[h % names.length]} ${String((h >>> 8) % 10000).padStart(4, "0")}`;
}

/** Where a visitor first appears: somewhere near the foot of the stone path. */
export function spawnFor(uid: string): Spot {
  const h = hashUid(uid);
  return {
    u: 0.38 + ((h % 1000) / 1000) * 0.24,
    v: 0.55 + (((h >>> 10) % 1000) / 1000) * 0.35,
  };
}
