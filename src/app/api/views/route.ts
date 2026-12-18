import { NextResponse } from "next/server";
import { FieldValue } from "firebase-admin/firestore";
import { db } from "@/lib/firebase-admin";

// One document holds the running total of page views for the whole site.
const counter = () => db.collection("settings").doc("views");

export const dynamic = "force-dynamic";

/** Counts one page view and returns the new total. */
export async function POST() {
  try {
    const ref = counter();
    await ref.set({ total: FieldValue.increment(1) }, { merge: true });
    const total = ((await ref.get()).data()?.total as number | undefined) ?? 0;
    return NextResponse.json({ total }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return NextResponse.json({ error: "Unavailable." }, { status: 503 });
  }
}
