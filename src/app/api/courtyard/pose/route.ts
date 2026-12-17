import { NextResponse } from "next/server";
import { COURTYARD_CHANNEL } from "@/lib/courtyard";
import { clampFloor, isRoom, isStance, POSE_EVENT, type Pose } from "@/lib/room";
import { db, verifyAnonymous } from "@/lib/firebase-admin";
import { pusher } from "@/lib/pusher";

// Where each visitor is in the rooms, so that someone arriving sees the others standing or sitting where
// they are. Kept apart from the courtyard's own places (/api/courtyard).
const poses = () => db.collection("courtyardPoses");

/** The least time between two poses of one visitor. */
const MIN_GAP_MS = 100;
/** A presence channel holds at most this many members. */
const MAX_MEMBERS = 100;

const unauthorized = () => NextResponse.json({ error: "Sign in first." }, { status: 401 });

/** Poses of the given members (?ids=a,b,c). Those who never had one are left out. */
export async function GET(req: Request) {
  if (!(await verifyAnonymous(req))) return unauthorized();
  const ids = (new URL(req.url).searchParams.get("ids") ?? "")
    .split(",")
    .filter((id) => /^[\w-]{1,128}$/.test(id))
    .slice(0, MAX_MEMBERS);
  const found: Record<string, Pose> = {};
  if (ids.length)
    for (const d of await db.getAll(...ids.map((id) => poses().doc(id)))) {
      const data = d.data();
      if (data) found[d.id] = { room: data.room, stance: data.stance, nx: data.nx, z: data.z, at: data.at };
    }
  return NextResponse.json(found);
}

/** Saves how the visitor stands and tells everyone else in the courtyard. */
export async function POST(req: Request) {
  const user = await verifyAnonymous(req);
  if (!user) return unauthorized();
  const { room, stance, nx, z, at, socketId } = await req.json().catch(() => ({}));
  if ((room !== null && !isRoom(room)) || !isStance(stance) || ![nx, z, at].every(Number.isFinite))
    return NextResponse.json({ error: "Invalid pose." }, { status: 400 });
  const pose: Pose = { room, stance, ...clampFloor({ nx, z }), at };

  const ref = poses().doc(user.uid);
  const accepted = await db.runTransaction(async (tx) => {
    const last = (await tx.get(ref)).data();
    if (last && Date.now() - last.savedAt < MIN_GAP_MS) return false;
    tx.set(ref, { ...pose, savedAt: Date.now() });
    return true;
  });
  if (!accepted) return NextResponse.json({ error: "Too fast." }, { status: 429 });

  // The uid comes from the verified token, so nobody can pose anyone else.
  await pusher().trigger(
    COURTYARD_CHANNEL,
    POSE_EVENT,
    { uid: user.uid, ...pose },
    /^\d+\.\d+$/.test(socketId ?? "") ? { socket_id: socketId } : undefined,
  );
  return NextResponse.json({ ok: true });
}
