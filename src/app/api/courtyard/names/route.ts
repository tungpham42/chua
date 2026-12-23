import { NextResponse } from "next/server";
import { isGender } from "@/lib/courtyard";
import { suggestNames } from "@/lib/usernames";

/**
 * A few free names for one gender (?gender=female). No sign-in needed: a first-time visitor picks a name
 * before entering, and these are only words from the public name bank.
 */
export async function GET(req: Request) {
  const gender = new URL(req.url).searchParams.get("gender");
  if (!isGender(gender)) return NextResponse.json({ error: "Choose a gender." }, { status: 400 });
  return NextResponse.json({ names: await suggestNames(gender) }, { headers: { "Cache-Control": "no-store" } });
}
