import { NextResponse } from "next/server";
import { db, verifyRequest } from "@/lib/firebase-admin";

export async function GET() {
  const snap = await db
    .collection("reflections")
    .orderBy("createdAt", "desc")
    .limit(30)
    .get();
  return NextResponse.json(
    snap.docs.map((d) => {
      const { text, author, imageUrl } = d.data();
      return { id: d.id, text, author, imageUrl };
    }),
  );
}

export async function POST(req: Request) {
  const user = await verifyRequest(req);
  if (!user)
    return NextResponse.json({ error: "Sign in first." }, { status: 401 });
  const { text, imageUrl } = await req.json();
  if (typeof text !== "string" || !text.trim() || text.length > 500)
    return NextResponse.json({ error: "Invalid text." }, { status: 400 });
  const safeImage =
    typeof imageUrl === "string" &&
    imageUrl.startsWith("https://res.cloudinary.com/")
      ? imageUrl
      : null;
  await db.collection("reflections").add({
    text: text.trim(),
    imageUrl: safeImage,
    uid: user.uid,
    author: (user.name as string | undefined)?.split(" ")[0] ?? "A visitor",
    createdAt: Date.now(),
  });
  return NextResponse.json({ ok: true });
}
