import { NextResponse } from "next/server";
import { v2 as cloudinary } from "cloudinary";
import { verifyRequest } from "@/lib/firebase-admin";

export async function POST(req: Request) {
  const user = await verifyRequest(req);
  if (!user)
    return NextResponse.json({ error: "Sign in first." }, { status: 401 });
  const timestamp = Math.round(Date.now() / 1000);
  const folder = "bodhisara/reflections";
  const signature = cloudinary.utils.api_sign_request(
    { timestamp, folder },
    process.env.CLOUDINARY_API_SECRET!,
  );
  return NextResponse.json({
    signature,
    timestamp,
    folder,
    apiKey: process.env.CLOUDINARY_API_KEY,
    cloudName: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
  });
}
