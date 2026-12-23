import { NextResponse } from "next/server";
import { buddhistNames, COURTYARD_CHANNEL, isGender, PROFILE_EVENT } from "@/lib/courtyard";
import { verifyAnonymous } from "@/lib/firebase-admin";
import { pusher } from "@/lib/pusher";
import { changeGender, chooseName, profilesOf, resetName } from "@/lib/usernames";

/** A presence channel holds at most this many members. */
const MAX_MEMBERS = 100;

const unauthorized = () => NextResponse.json({ error: "Sign in first." }, { status: 401 });

/**
 * Names and genders of the given members (?ids=a,b,c) as they are now. The presence channel's own member
 * info dates from when each one joined, so it misses a change made since.
 */
export async function GET(req: Request) {
  if (!(await verifyAnonymous(req))) return unauthorized();
  const ids = (new URL(req.url).searchParams.get("ids") ?? "")
    .split(",")
    .filter((id) => /^[\w-]{1,128}$/.test(id))
    .slice(0, MAX_MEMBERS);
  return NextResponse.json(Object.fromEntries(await profilesOf(ids)));
}

/**
 * Gives the visitor the name they chose ({ gender, name }), changes their gender ({ gender }) or gives them a
 * new name ({ reset: true }), and tells everyone in the courtyard.
 */
export async function POST(req: Request) {
  const user = await verifyAnonymous(req);
  if (!user) return unauthorized();
  const { gender, name, reset } = await req.json().catch(() => ({}));
  let profile;
  if (reset === true) profile = await resetName(user.uid);
  else if (name !== undefined) {
    // Only names from the bank: a visitor picks one, but cannot write their own.
    if (!isGender(gender) || !buddhistNames[gender].includes(name))
      return NextResponse.json({ error: "Not a name on offer." }, { status: 400 });
    profile = await chooseName(user.uid, gender, name);
  } else if (isGender(gender)) profile = await changeGender(user.uid, gender);
  else return NextResponse.json({ error: "Choose a gender." }, { status: 400 });
  if (profile === "none") return NextResponse.json({ error: "Enter the courtyard first." }, { status: 404 });
  if (profile === "taken") return NextResponse.json({ error: "Name taken." }, { status: 409 });
  if (profile === "soon") return NextResponse.json({ error: "Too fast." }, { status: 429 });

  // The uid comes from the verified token, so nobody can change anyone else. Our own other tabs hear it too.
  await pusher().trigger(COURTYARD_CHANNEL, PROFILE_EVENT, { uid: user.uid, ...profile });
  return NextResponse.json(profile);
}
