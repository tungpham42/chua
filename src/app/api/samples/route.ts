import { NextResponse } from "next/server";
import { offeredSamples } from "@/lib/posts";

// Read on every request, so the admin's changes show at once.
export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json(await offeredSamples());
}
