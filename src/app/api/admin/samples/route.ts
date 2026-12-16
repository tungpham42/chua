import { NextResponse } from "next/server";
import { locales } from "@/i18n/config";
import { verifyAdmin } from "@/lib/firebase-admin";
import {
  addSample,
  allSamples,
  removeSample,
  setSampleOffered,
} from "@/lib/posts";
import { maxSampleLength, sampleKinds } from "@/lib/samples";

const forbidden = () =>
  NextResponse.json({ error: "Admins only." }, { status: 403 });
const invalid = () =>
  NextResponse.json({ error: "Invalid sample." }, { status: 400 });

const existing = async (id: unknown) =>
  (await allSamples()).find((s) => s.id === id && !s.deleted);

export async function POST(req: Request) {
  if (!(await verifyAdmin(req))) return forbidden();
  const { kind, texts } = await req.json().catch(() => ({}));
  if (!sampleKinds.includes(kind)) return invalid();
  // Every language is required, so no reader is shown a language they did not choose.
  const clean = locales.map((l) => {
    const text = texts?.[l];
    return [l, typeof text === "string" ? text.trim() : ""] as const;
  });
  if (clean.some(([, text]) => !text || text.length > maxSampleLength))
    return invalid();
  await addSample(kind, Object.fromEntries(clean) as Parameters<typeof addSample>[1]);
  return NextResponse.json({ ok: true });
}

export async function PUT(req: Request) {
  if (!(await verifyAdmin(req))) return forbidden();
  const { id, offered } = await req.json().catch(() => ({}));
  const sample = await existing(id);
  if (!sample || typeof offered !== "boolean") return invalid();
  await setSampleOffered(sample.id, offered);
  return NextResponse.json({ ok: true });
}

export async function DELETE(req: Request) {
  if (!(await verifyAdmin(req))) return forbidden();
  const { id } = await req.json().catch(() => ({}));
  const sample = await existing(id);
  // Built-in samples can only be switched off.
  if (!sample?.custom) return invalid();
  await removeSample(sample.id);
  return NextResponse.json({ ok: true });
}
