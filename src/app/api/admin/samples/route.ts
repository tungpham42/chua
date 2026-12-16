import { NextResponse } from "next/server";
import { verifyAdmin } from "@/lib/firebase-admin";
import { setSampleOffered } from "@/lib/posts";
import { findSample } from "@/lib/samples";

export async function PUT(req: Request) {
  if (!(await verifyAdmin(req)))
    return NextResponse.json({ error: "Admins only." }, { status: 403 });
  const { id, offered } = await req.json().catch(() => ({}));
  const sample = findSample("prayers", id) ?? findSample("reflections", id);
  if (!sample || typeof offered !== "boolean")
    return NextResponse.json({ error: "Invalid sample." }, { status: 400 });
  await setSampleOffered(sample.id, offered);
  return NextResponse.json({ ok: true });
}
