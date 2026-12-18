import "server-only";
import { db } from "./firebase-admin";
import { isPose, type Pose } from "./room";

// Where each visitor is in the rooms (sitting or standing, and where on the floor), so that someone arriving
// sees the others as they are, and a visitor coming back finds themselves as they were. Kept apart from the
// courtyard's own places (`courtyard`, see the /api/courtyard routes).
const poses = () => db.collection("courtyardPoses");

/** The least time between two poses of one visitor. */
const MIN_GAP_MS = 100;

/** The last pose of each of these visitors. Those who never had one are left out. */
export async function posesOf(uids: string[]): Promise<Map<string, Pose>> {
  const found = new Map<string, Pose>();
  if (!uids.length) return found;
  for (const d of await db.getAll(...uids.map((uid) => poses().doc(uid)))) {
    const { room, stance, nx, z, at } = d.data() ?? {};
    const pose = { room, stance, nx, z, at };
    if (isPose(pose)) found.set(d.id, pose);
  }
  return found;
}

/** Saves a visitor's pose. Returns false, and saves nothing, if they posed again too soon after the last time. */
export function savePose(uid: string, pose: Pose): Promise<boolean> {
  const ref = poses().doc(uid);
  return db.runTransaction(async (tx) => {
    const last = (await tx.get(ref)).data();
    if (last && Date.now() - last.savedAt < MIN_GAP_MS) return false;
    tx.set(ref, { ...pose, savedAt: Date.now() });
    return true;
  });
}
