import { NextResponse } from "next/server";
import { COURTYARD_CHANNEL, type Move } from "@/lib/courtyard";
import type { Pose } from "@/lib/room";
import { db } from "@/lib/firebase-admin";
import { pusher } from "@/lib/pusher";
import { namesOf } from "@/lib/usernames";

// A presence channel can only be joined by signing in, but a guest who has not entered the courtyard
// should still see who is there. This is that view: the channel's current members, where they stand in the courtyard and how they sit or stand in the rooms.
// It is read-only, and holds nothing that members do not already see of each other (a uid, a name and a place).

/** A presence channel holds at most this many members. */
const MAX_MEMBERS = 100;
/** Every guest polls this, so one answer is shared for a few seconds instead of asking Pusher each time. */
const CACHE_MS = 3000;

type Member = { uid: string; name?: string; pose?: Pose } & Partial<Move>;
let cached: { at: number; members: Member[] } | undefined;
let pending: Promise<Member[]> | undefined;

async function load(): Promise<Member[]> {
  const res = await pusher().get({ path: `/channels/${COURTYARD_CHANNEL}/users` });
  if (!res.ok) throw new Error(`Pusher answered ${res.status}`);
  const { users } = (await res.json()) as { users: { id: string }[] };
  const ids = users
    .map((u) => u.id)
    .filter((id) => /^[\w-]{1,128}$/.test(id))
    .slice(0, MAX_MEMBERS);
  const spots = new Map<string, Move>();
  if (ids.length)
    for (const d of await db.getAll(...ids.map((id) => db.collection("courtyard").doc(id)))) {
      const data = d.data();
      if (data) spots.set(d.id, { u: data.u, v: data.v, at: data.at });
    }
  // Where each one sits or stands in the rooms, so that a guest sees the hall as the members do.
  const poses = new Map<string, Pose>();
  if (ids.length)
    for (const d of await db.getAll(...ids.map((id) => db.collection("courtyardPoses").doc(id)))) {
      const data = d.data();
      if (data) poses.set(d.id, { room: data.room, stance: data.stance, nx: data.nx, z: data.z, at: data.at });
    }
  const names = await namesOf(ids);
  return ids.map((uid) => ({ uid, name: names.get(uid), ...spots.get(uid), pose: poses.get(uid) }));
}

/** Who is in the courtyard now, with the last place of each. No sign-in needed. */
export async function GET() {
  try {
    if (!cached || Date.now() - cached.at > CACHE_MS) {
      pending ??= load().finally(() => (pending = undefined));
      cached = { at: Date.now(), members: await pending };
    }
    return NextResponse.json(
      { members: cached.members },
      { headers: { "Cache-Control": "public, s-maxage=3, stale-while-revalidate=3" } },
    );
  } catch {
    return NextResponse.json({ error: "Unavailable." }, { status: 502 });
  }
}
