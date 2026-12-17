import "server-only";
import { db } from "./firebase-admin";
import { nameCandidate } from "./courtyard";

// Who holds which name. `usernames/{uid}` is a visitor's name; `names/{name}` reserves it, so that no two
// visitors are ever given the same one.
const holder = (uid: string) => db.collection("usernames").doc(uid);
const reservation = (name: string) => db.collection("names").doc(name);

/** The visitor's name, reserving a free one the first time. */
export function claimName(uid: string): Promise<string> {
  return db.runTransaction(async (tx) => {
    const held = (await tx.get(holder(uid))).data();
    if (held) return held.name as string;
    for (let attempt = 0; ; attempt++) {
      const name = nameCandidate(uid, attempt);
      if ((await tx.get(reservation(name))).exists) continue;
      const createdAt = Date.now();
      tx.create(reservation(name), { uid, createdAt });
      tx.create(holder(uid), { name, createdAt });
      return name;
    }
  });
}

/** The names already held by these visitors. */
export async function namesOf(uids: string[]): Promise<Map<string, string>> {
  if (!uids.length) return new Map();
  const docs = await db.getAll(...uids.map(holder));
  return new Map(docs.flatMap((d) => (d.exists ? [[d.id, d.data()!.name as string]] : [])));
}
