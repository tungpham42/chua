import { NextResponse } from "next/server";
import { isDeity } from "@/lib/deities";
import { verifyRequest } from "@/lib/firebase-admin";
import { addPosts, latest, prayers } from "@/lib/posts";

export async function GET(req: Request) {
  const deity = new URL(req.url).searchParams.get("deity");
  if (!isDeity(deity))
    return NextResponse.json({ error: "Unknown altar." }, { status: 400 });
  return NextResponse.json(await latest(prayers(deity), 20));
}

export async function POST(req: Request) {
  const user = await verifyRequest(req);
  if (!user)
    return NextResponse.json({ error: "Sign in first." }, { status: 401 });
  const { deity, sampleIds, name } = await req.json().catch(() => ({}));
  if (
    !isDeity(deity) ||
    !(await addPosts(prayers(deity), "prayers", user, sampleIds, name))
  )
    return NextResponse.json({ error: "Invalid prayer." }, { status: 400 });
  return NextResponse.json({ ok: true });
}
