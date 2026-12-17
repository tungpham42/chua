import "server-only";
import { db } from "./firebase-admin";
import type { Ancestor, AncestorInput } from "./ancestors";

const collection = () => db.collection("ancestors");

/** Oldest entry first, so that a niche keeps its ancestor when new ones are added. */
export async function listAncestors(): Promise<Ancestor[]> {
  const snap = await collection().orderBy("createdAt").get();
  return snap.docs.map((d) => {
    const { fullName, birth, death } = d.data() as AncestorInput;
    return { id: d.id, fullName, birth, death };
  });
}

export const addAncestor = (input: AncestorInput) => collection().add({ ...input, createdAt: Date.now() });

/** Returns false if the record no longer exists. */
export async function updateAncestor(id: string, input: AncestorInput) {
  const doc = collection().doc(id);
  if (!(await doc.get()).exists) return false;
  await doc.update({ ...input, updatedAt: Date.now() });
  return true;
}

export const removeAncestor = (id: string) => collection().doc(id).delete();
