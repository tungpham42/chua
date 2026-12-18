import { NextResponse } from "next/server";
import { COURTYARD_CHANNEL } from "@/lib/courtyard";
import { clampFloor, isRoom, isStance, POSE_EVENT, type Pose } from "@/lib/room";
import { verifyAnonymous } from "@/lib/firebase-admin";
import { posesOf, savePose } from "@/lib/poses";
import { pusher } from "@/lib/pusher";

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
  return NextResponse.json(Object.fromEntries(await posesOf(ids)));
}

/** Saves how the visitor stands and tells everyone else in the courtyard. */
export async function POST(req: Request) {
  const user = await verifyAnonymous(req);
  if (!user) return unauthorized();
  const { room, stance, nx, z, at, socketId } = await req.json().catch(() => ({}));
  if ((room !== null && !isRoom(room)) || !isStance(stance) || ![nx, z, at].every(Number.isFinite))
    return NextResponse.json({ error: "Invalid pose." }, { status: 400 });
  const pose: Pose = { room, stance, ...clampFloor({ nx, z }), at };

  if (!(await savePose(user.uid, pose)))
    return NextResponse.json({ error: "Too fast." }, { status: 429 });

  // The uid comes from the verified token, so nobody can pose anyone else.
  await pusher().trigger(
    COURTYARD_CHANNEL,
    POSE_EVENT,
    { uid: user.uid, ...pose },
    /^\d+\.\d+$/.test(socketId ?? "") ? { socket_id: socketId } : undefined,
  );
  return NextResponse.json({ ok: true });
}
