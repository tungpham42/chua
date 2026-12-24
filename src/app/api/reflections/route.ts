import { NextResponse } from "next/server";
import { verifyRequest } from "@/lib/firebase-admin";
import { addPosts, latest, reflections } from "@/lib/posts";

export async function GET() {
  const items = await latest(reflections(), 30);
  return NextResponse.json(items);
}

export async function POST(req: Request) {
  const user = await verifyRequest(req);
  if (!user)
    return NextResponse.json({ error: "Sign in first." }, { status: 401 });
  const { sampleIds, name } = await req.json().catch(() => ({}));
  if (!(await addPosts(reflections(), "reflections", user, sampleIds, name)))
    return NextResponse.json({ error: "Invalid sample." }, { status: 400 });
  return NextResponse.json({ ok: true });
}
