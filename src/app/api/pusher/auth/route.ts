import { NextResponse } from "next/server";
import { COURTYARD_CHANNEL, isGender } from "@/lib/courtyard";
import { db, verifyAnonymous } from "@/lib/firebase-admin";
import { pusher } from "@/lib/pusher";
import { claimName } from "@/lib/usernames";

/** Lets an anonymous visitor subscribe to the courtyard, under the name that goes with their uid. */
export async function POST(req: Request) {
  const user = await verifyAnonymous(req);
  if (!user)
    return NextResponse.json({ error: "Sign in first." }, { status: 401 });
  const { socketId, channelName, gender } = await req.json().catch(() => ({}));
  if (channelName !== COURTYARD_CHANNEL || !/^\d+\.\d+$/.test(socketId ?? ""))
    return NextResponse.json({ error: "Not allowed." }, { status: 403 });
  const name = await claimName(user.uid, isGender(gender) ? gender : null);
  if (!name)
    return NextResponse.json({ error: "Choose a gender." }, { status: 400 });
  // Their last place goes along, so those already here see a returning visitor where they left off.
  const saved = (await db.collection("courtyard").doc(user.uid).get()).data();
  return NextResponse.json(
    pusher().authorizeChannel(socketId, channelName, {
      user_id: user.uid,
      user_info: {
        name,
        ...(saved && { u: saved.u, v: saved.v, at: saved.at }),
      },
    }),
  );
}
