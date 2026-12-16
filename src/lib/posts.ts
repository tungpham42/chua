import "server-only";
import type { DecodedIdToken } from "firebase-admin/auth";
import { db } from "./firebase-admin";
import type { Deity } from "./deities";

export const reflections = () => db.collection("reflections");
// One subcollection per statue, so listing newest-first needs no composite index.
export const prayers = (deity: Deity) => db.collection("altars").doc(deity).collection("prayers");

/** Text and signature of a new comment or prayer, or null if the text is not acceptable. */
export function newPost(user: DecodedIdToken, text: unknown, name: unknown) {
  if (typeof text !== "string" || !text.trim() || text.length > 500) return null;
  const given = typeof name === "string" ? name.trim().slice(0, 40) : "";
  return {
    text: text.trim(),
    uid: user.uid,
    // Anonymous accounts have no name of their own; the page translates this placeholder.
    author: given || "A visitor",
    createdAt: Date.now(),
  };
}

export async function latest(collection: FirebaseFirestore.CollectionReference, limit: number) {
  const snap = await collection.orderBy("createdAt", "desc").limit(limit).get();
  return snap.docs.map((d) => {
    const { text, author, imageUrl, createdAt } = d.data();
    return {
      id: d.id,
      text: text as string,
      author: author as string,
      imageUrl: (imageUrl ?? undefined) as string | undefined,
      createdAt: createdAt as number,
    };
  });
}
