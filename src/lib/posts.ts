import "server-only";
import type { DecodedIdToken } from "firebase-admin/auth";
import { db } from "./firebase-admin";
import type { Deity } from "./deities";
import { findSample, type SampleKind } from "./samples";

export const reflections = () => db.collection("reflections");
// One subcollection per statue, so listing newest-first needs no composite index.
export const prayers = (deity: Deity) =>
  db.collection("altars").doc(deity).collection("prayers");

const sampleSettings = () => db.collection("settings").doc("samples");

/** Ids of the samples the admin has switched off. Everything else is offered. */
export async function hiddenSamples(): Promise<string[]> {
  const hidden: Record<string, boolean> =
    (await sampleSettings().get()).data()?.hidden ?? {};
  return Object.keys(hidden).filter((id) => hidden[id]);
}

export async function setSampleOffered(id: string, offered: boolean) {
  // Merging one key keeps two quick changes from overwriting each other.
  await sampleSettings().set({ hidden: { [id]: !offered } }, { merge: true });
}

/**
 * Saves the chosen sample as a new comment or prayer. Returns false if that sample is not on offer.
 * One document per visitor and sample: choosing it again moves it to the top instead of adding a copy.
 */
export async function addPost(
  collection: FirebaseFirestore.CollectionReference,
  kind: SampleKind,
  user: DecodedIdToken,
  sampleId: unknown,
) {
  const sample = findSample(kind, sampleId);
  if (!sample || (await hiddenSamples()).includes(sample.id)) return false;
  await collection.doc(`${user.uid}_${sample.id}`).set({
    sampleId: sample.id,
    uid: user.uid,
    // The page translates this placeholder. Visitors cannot add a name of their own.
    author: "A visitor",
    createdAt: Date.now(),
  });
  return true;
}

export async function latest(
  collection: FirebaseFirestore.CollectionReference,
  limit: number,
) {
  const snap = await collection.orderBy("createdAt", "desc").limit(limit).get();
  return snap.docs.map((d) => {
    const { text, sampleId, author, imageUrl, createdAt } = d.data();
    return {
      id: d.id,
      text: text as string | undefined,
      sampleId: sampleId as string | undefined,
      author: author as string,
      imageUrl: (imageUrl ?? undefined) as string | undefined,
      createdAt: createdAt as number,
    };
  });
}
