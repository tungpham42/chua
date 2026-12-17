import { NextResponse } from "next/server";
import { addAncestor, removeAncestor, updateAncestor } from "@/lib/ancestor-store";
import { cleanAncestor } from "@/lib/ancestors";
import { verifyAdmin } from "@/lib/firebase-admin";

// Reading is public (/api/ancestors). Only the admin may create, change or delete.
const fail = (error: string, status: number) => NextResponse.json({ error }, { status });
const validId = (id: unknown): id is string => typeof id === "string" && /^[\w-]{1,128}$/.test(id);

export async function POST(req: Request) {
  if (!(await verifyAdmin(req))) return fail("Admins only.", 403);
  const input = cleanAncestor(await req.json().catch(() => null));
  if (!input) return fail("Invalid ancestor.", 400);
  await addAncestor(input);
  return NextResponse.json({ ok: true });
}

export async function PUT(req: Request) {
  if (!(await verifyAdmin(req))) return fail("Admins only.", 403);
  const body = await req.json().catch(() => null);
  const input = cleanAncestor(body);
  if (!input || !validId(body.id)) return fail("Invalid ancestor.", 400);
  if (!(await updateAncestor(body.id, input))) return fail("Not found.", 404);
  return NextResponse.json({ ok: true });
}

export async function DELETE(req: Request) {
  if (!(await verifyAdmin(req))) return fail("Admins only.", 403);
  const { id } = (await req.json().catch(() => null)) ?? {};
  if (!validId(id)) return fail("Invalid ancestor.", 400);
  await removeAncestor(id);
  return NextResponse.json({ ok: true });
}
