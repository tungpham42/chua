/** What the browser and the server share about where visitors stand in the temple's rooms. */

/** The rooms where a visitor can stand up, walk about and sit down again. */
export const ROOMS = [
  "hall",
  "memorial",
  "library",
  "jewels",
  "zen",
  "sutra",
  "bell",
  "recite",
  "bath",
] as const;
export type Room = (typeof ROOMS)[number];
export const isRoom = (value: unknown): value is Room =>
  ROOMS.includes(value as Room);

export type Stance = "sit" | "stand";
export const isStance = (value: unknown): value is Stance =>
  value === "sit" || value === "stand";

/** Fired on the courtyard presence channel (see COURTYARD_CHANNEL) whenever a visitor's pose changes. */
export const POSE_EVENT = "pose";

/** How far back and how near a visitor may walk on a room's floor, in the stage's own units. */
export const FLOOR_Z_MIN = -8;
export const FLOOR_Z_MAX = 3;

/**
 * Where a visitor is: the room they are in (null while elsewhere), whether they sit or stand, and their
 * place on the floor. nx is the horizontal place on screen (-1 to 1) so it holds on any screen size.
 * `at` orders the messages, so that a late one never overrides a newer one.
 */
export type Pose = {
  room: Room | null;
  stance: Stance;
  nx: number;
  z: number;
  at: number;
};

/** Whether something that came over the wire (a saved pose, a member's info) is a whole pose. */
export const isPose = (value: unknown): value is Pose => {
  const p = value as Partial<Pose> | null;
  return (
    !!p &&
    typeof p === "object" &&
    (p.room === null || isRoom(p.room)) &&
    isStance(p.stance) &&
    [p.nx, p.z, p.at].every(Number.isFinite)
  );
};

export const clampFloor = ({ nx, z }: { nx: number; z: number }) => ({
  nx: Math.min(1, Math.max(-1, nx)),
  z: Math.min(FLOOR_Z_MAX, Math.max(FLOOR_Z_MIN, z)),
});

/**
 * Whether a visitor takes a cushion in the main hall. Someone with no pose yet, or in no room, counts as
 * sitting here; standing up, or sitting in another room, leaves the cushion empty. Kept here so that the
 * cushions and the hall's floor (RoomStage) always agree on where everyone is.
 */
export const sitsInHall = (pose: Pose | undefined) =>
  !pose ||
  (pose.stance === "sit" && (pose.room === "hall" || pose.room === null));
