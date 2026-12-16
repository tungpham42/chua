import { NextResponse } from "next/server";
import { verifyRequest } from "@/lib/firebase-admin";
import { latest, newPost, reflections } from "@/lib/posts";

export async function GET() {
  const items = await latest(reflections(), 30);
  return NextResponse.json(items);
}

export async function POST(req: Request) {
  const user = await verifyRequest(req);
  if (!user)
    return NextResponse.json({ error: "Sign in first." }, { status: 401 });
  const { text, imageUrl, name } = await req.json().catch(() => ({}));
  const post = newPost(user, text, name);
  if (!post)
    return NextResponse.json({ error: "Invalid text." }, { status: 400 });
  // Only pictures from this site's own Cloudinary account.
  const safeImage =
    typeof imageUrl === "string" &&
    imageUrl.startsWith(
      `https://res.cloudinary.com/${process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME}/`,
    )
      ? imageUrl
      : null;
  await reflections().add({ ...post, imageUrl: safeImage });
  return NextResponse.json({ ok: true });
}
