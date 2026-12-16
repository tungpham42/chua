import { NextResponse } from "next/server";
import { v2 as cloudinary } from "cloudinary";
import { deities, isDeity } from "@/lib/deities";
import { verifyAdmin } from "@/lib/firebase-admin";
import {
  allSamples,
  hiddenSamples,
  latest,
  prayers,
  reflections,
} from "@/lib/posts";

const forbidden = () =>
  NextResponse.json({ error: "Admins only." }, { status: 403 });

export async function GET(req: Request) {
  if (!(await verifyAdmin(req))) return forbidden();
  const [hidden, samples, comments, ...altars] = await Promise.all([
    hiddenSamples(),
    allSamples(),
    latest(reflections(), 100),
    ...deities.map(async (deity) =>
      (await latest(prayers(deity), 100)).map((p) => ({ ...p, deity })),
    ),
  ]);
  return NextResponse.json({
    hidden,
    samples: samples.filter((s) => !s.deleted),
    reflections: comments,
    prayers: altars.flat().sort((a, b) => b.createdAt - a.createdAt),
  });
}

/** Also removes the picture from Cloudinary, so a deleted comment leaves nothing public behind. */
async function destroyImage(url: unknown) {
  const id =
    typeof url === "string" &&
    url.match(/\/(bodhisara\/reflections\/[^/.]+)\.\w+$/)?.[1];
  if (!id) return;
  cloudinary.config({
    cloud_name: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
  });
  await cloudinary.uploader.destroy(id, { invalidate: true });
}

export async function DELETE(req: Request) {
  if (!(await verifyAdmin(req))) return forbidden();
  const { id, deity } = await req.json().catch(() => ({}));
  if (
    typeof id !== "string" ||
    !/^[\w-]{1,128}$/.test(id) ||
    (deity !== undefined && !isDeity(deity))
  )
    return NextResponse.json({ error: "Invalid post." }, { status: 400 });
  const doc = (deity ? prayers(deity) : reflections()).doc(id);
  const imageUrl = (await doc.get()).data()?.imageUrl;
  await destroyImage(imageUrl).catch((e) =>
    console.error("Could not delete image", e),
  );
  await doc.delete();
  return NextResponse.json({ ok: true });
}
