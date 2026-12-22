import "server-only";
import { db } from "./firebase-admin";
import { buddhistNames, nameCandidate, type Gender } from "./courtyard";

// Who holds which name. `usernames/{uid}` is a visitor's name; `names/{name}` reserves it, so that no two
// visitors are ever given the same one.
const holder = (uid: string) => db.collection("usernames").doc(uid);
const reservation = (name: string) => db.collection("names").doc(name);

export type Profile = { name: string; gender?: Gender };

/**
 * The visitor's name and gender, reserving a free one the first time. Once a name has been given for a gender it stays.
 * A name given before visitors were asked is kept if it is on the chosen list, and replaced if it is not.
 * Returns null for a visitor with no name yet who has not said their gender.
 */
export function claimName(uid: string, gender: Gender | null): Promise<Profile | null> {
  return db.runTransaction(async (tx) => {
    const held = (await tx.get(holder(uid))).data();
    if (held && (held.gender || !gender)) return { name: held.name as string, gender: held.gender as Gender | undefined };
    if (!gender) return null;
    const old = held?.name as string | undefined;
    // A numbered name ("Minh An 2") belongs to the same list as the name without its number.
    if (old && buddhistNames[gender].includes(old.replace(/ \d+$/, ""))) {
      tx.update(holder(uid), { gender });
      return { name: old, gender };
    }
    for (let attempt = 0; ; attempt++) {
      const name = nameCandidate(uid, gender, attempt);
      if ((await tx.get(reservation(name))).exists) continue;
      const createdAt = Date.now();
      if (old) tx.delete(reservation(old));
      tx.create(reservation(name), { uid, createdAt });
      tx.set(holder(uid), { name, gender, createdAt });
      return { name, gender };
    }
  });
}

/** The names and genders already held by these visitors. */
export async function profilesOf(uids: string[]): Promise<Map<string, Profile>> {
  if (!uids.length) return new Map();
  const docs = await db.getAll(...uids.map(holder));
  return new Map(
    docs.flatMap((d) => (d.exists ? [[d.id, { name: d.data()!.name as string, gender: d.data()!.gender as Gender | undefined }]] : [])),
  );
}
