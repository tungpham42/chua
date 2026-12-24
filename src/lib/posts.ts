import "server-only";
import type { DecodedIdToken } from "firebase-admin/auth";
import { db } from "./firebase-admin";
import type { Deity } from "./deities";
import { locales, type Locale } from "@/i18n/config";
import { cleanName } from "./name";
import { sampleKinds, samples, type Sample, type SampleKind } from "./samples";

export const reflections = () => db.collection("reflections");
// One subcollection per statue, so listing newest-first needs no composite index.
export const prayers = (deity: Deity) =>
  db.collection("altars").doc(deity).collection("prayers");

const sampleSettings = () => db.collection("settings").doc("samples");

// Samples added by the admin.
const customSamples = () => db.collection("samples");

export type StoredSample = Sample & {
  kind: SampleKind;
  custom: boolean;
  deleted: boolean;
};

/** Built-in and added samples, including deleted ones, which old posts still point to. */
export async function allSamples(): Promise<StoredSample[]> {
  const builtIn = sampleKinds.flatMap((kind) =>
    samples[kind].map((s) => ({ ...s, kind, custom: false, deleted: false })),
  );
  const snap = await customSamples().orderBy("createdAt").get();
  const added = snap.docs.map((d) => {
    const data = d.data();
    const texts = Object.fromEntries(
      locales.map((l) => [l, data[l] as string]),
    ) as Record<Locale, string>;
    return {
      ...texts,
      id: d.id,
      kind: data.kind as SampleKind,
      custom: true,
      deleted: Boolean(data.deleted),
    };
  });
  return [...builtIn, ...added];
}

export async function addSample(
  kind: SampleKind,
  texts: Record<Locale, string>,
) {
  await customSamples().add({ ...texts, kind, createdAt: Date.now() });
}

/** Marks an added sample as deleted. It is kept so that old posts still have their text. */
export async function removeSample(id: string) {
  await customSamples().doc(id).update({ deleted: true });
}

/** What visitors may choose from. */
export async function offeredSamples(): Promise<Record<SampleKind, Sample[]>> {
  const [all, hidden] = await Promise.all([allSamples(), hiddenSamples()]);
  const offered = all.filter((s) => !s.deleted && !hidden.includes(s.id));
  return {
    prayers: offered.filter((s) => s.kind === "prayers"),
    reflections: offered.filter((s) => s.kind === "reflections"),
  };
}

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
 * Saves each chosen sample as a new comment or prayer. Returns false, saving nothing, if none is chosen
 * or any of them is not on offer.
 * One document per visitor and sample: choosing it again moves it to the top instead of adding a copy.
 * The name is optional. Without one, the placeholder below is stored and the page translates it.
 */
export async function addPosts(
  collection: FirebaseFirestore.CollectionReference,
  kind: SampleKind,
  user: DecodedIdToken,
  sampleIds: unknown,
  name?: unknown,
) {
  if (!Array.isArray(sampleIds) || !sampleIds.length) return false;
  const offered = (await offeredSamples())[kind];
  const ids = [...new Set<unknown>(sampleIds)];
  const chosen = ids.flatMap((id) => offered.find((s) => s.id === id) ?? []);
  if (chosen.length !== ids.length) return false;
  // Without a name, the page translates this placeholder.
  const author = cleanName(name) || "A visitor";
  const createdAt = Date.now();
  const batch = db.batch();
  for (const sample of chosen) {
    batch.set(collection.doc(`${user.uid}_${sample.id}`), {
      sampleId: sample.id,
      uid: user.uid,
      author,
      createdAt,
    });
  }
  await batch.commit();
  return true;
}

export async function latest(
  collection: FirebaseFirestore.CollectionReference,
  limit: number,
) {
  const [snap, all] = await Promise.all([
    collection.orderBy("createdAt", "desc").limit(limit).get(),
    allSamples(),
  ]);
  return snap.docs.map((d) => {
    const { text, sampleId, author, imageUrl, createdAt } = d.data();
    return {
      id: d.id,
      text: text as string | undefined,
      sampleId: sampleId as string | undefined,
      texts: all.find((s) => s.id === sampleId) as Sample | undefined,
      author: author as string,
      imageUrl: (imageUrl ?? undefined) as string | undefined,
      createdAt: createdAt as number,
    };
  });
}
