import { NextResponse } from "next/server";
import { clampSpot, COURTYARD_CHANNEL, MOVE_EVENT, type Move } from "@/lib/courtyard";
import { db, verifyAnonymous } from "@/lib/firebase-admin";
import { pusher } from "@/lib/pusher";

// The last place of each visitor, so that someone arriving sees the others where they are.
const spots = () => db.collection("courtyard");

/** The least time between two moves of one visitor. */
const MIN_GAP_MS = 100;
/** A presence channel holds at most this many members. */
const MAX_MEMBERS = 10000;

const unauthorized = () =>
  NextResponse.json({ error: "Sign in first." }, { status: 401 });

/** Places of the given members (?ids=a,b,c). Those who never moved are left out. */
export async function GET(req: Request) {
  if (!(await verifyAnonymous(req))) return unauthorized();
  const ids = (new URL(req.url).searchParams.get("ids") ?? "")
    .split(",")
    .filter((id) => /^[\w-]{1,128}$/.test(id))
    .slice(0, MAX_MEMBERS);
  const found: Record<string, Move> = {};
  if (ids.length)
    for (const d of await db.getAll(...ids.map((id) => spots().doc(id)))) {
      const data = d.data();
      if (data) found[d.id] = { u: data.u, v: data.v, at: data.at };
    }
  return NextResponse.json(found);
}

/** Saves where the visitor is heading and tells everyone else in the courtyard. */
export async function POST(req: Request) {
  const user = await verifyAnonymous(req);
  if (!user) return unauthorized();
  const { u, v, at, socketId } = await req.json().catch(() => ({}));
  if (![u, v, at].every(Number.isFinite))
    return NextResponse.json({ error: "Invalid move." }, { status: 400 });
  const move: Move = { ...clampSpot({ u, v }), at };

  const ref = spots().doc(user.uid);
  const accepted = await db.runTransaction(async (tx) => {
    const last = (await tx.get(ref)).data();
    if (last && Date.now() - last.savedAt < MIN_GAP_MS) return false;
    tx.set(ref, { ...move, savedAt: Date.now() });
    return true;
  });
  if (!accepted)
    return NextResponse.json({ error: "Too fast." }, { status: 429 });

  // The uid comes from the verified token, so nobody can move anyone else.
  await pusher().trigger(
    COURTYARD_CHANNEL,
    MOVE_EVENT,
    { uid: user.uid, ...move },
    /^\d+\.\d+$/.test(socketId ?? "") ? { socket_id: socketId } : undefined,
  );
  return NextResponse.json({ ok: true });
}
