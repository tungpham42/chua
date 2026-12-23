import "server-only";
import { db } from "./firebase-admin";
import { buddhistNames, nameCandidate, type Gender, type Profile } from "./courtyard";

// Who holds which name. `usernames/{uid}` is a visitor's name; `names/{name}` reserves it, so that no two
// visitors are ever given the same one.
const holder = (uid: string) => db.collection("usernames").doc(uid);
const reservation = (name: string) => db.collection("names").doc(name);

export type { Profile };

/** The least time between two renames, or between two gender switches, by one visitor. */
const CHANGE_GAP_MS = 3000;

const profileFrom = (data: FirebaseFirestore.DocumentData): Profile => ({
  name: data.name as string,
  gender: data.gender as Gender | undefined,
  ...(data.changedAt && { changedAt: data.changedAt as number }),
});

/**
 * The visitor's name and gender, reserving a free one the first time. Asking again changes neither: see changeGender, chooseName and resetName.
 * A name given before visitors were asked is kept if it is on the chosen list, and replaced if it is not.
 * Returns null for a visitor with no name yet who has not said their gender.
 */
export function claimName(uid: string, gender: Gender | null): Promise<Profile | null> {
  return db.runTransaction(async (tx) => {
    const held = (await tx.get(holder(uid))).data();
    if (held && (held.gender || !gender)) return profileFrom(held);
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

/**
 * Switches a visitor's gender. Their name is kept if it is also on the other list; otherwise it is released
 * and they get one from that list. Returns "none" for a visitor with no name yet, "soon" if they switch too fast.
 */
export function changeGender(uid: string, gender: Gender): Promise<Profile | "none" | "soon"> {
  return db.runTransaction(async (tx) => {
    const held = (await tx.get(holder(uid))).data();
    if (!held) return "none";
    if (held.gender === gender) return profileFrom(held);
    const changedAt = Date.now();
    if (changedAt - (held.switchedAt ?? 0) < CHANGE_GAP_MS) return "soon";
    const old = held.name as string;
    // Every read comes before the writes, as a Firestore transaction requires.
    let name = old;
    if (!buddhistNames[gender].includes(old.replace(/ \d+$/, ""))) {
      for (let attempt = 0; ; attempt++) {
        name = nameCandidate(uid, gender, attempt);
        if (!(await tx.get(reservation(name))).exists) break;
      }
      tx.delete(reservation(old));
      tx.create(reservation(name), { uid, createdAt: changedAt });
    }
    tx.update(holder(uid), { name, gender, changedAt, switchedAt: changedAt });
    return { name, gender, changedAt };
  });
}

/**
 * Releases the visitor's name and gives them another from their gender's list, for one who would rather not
 * pick: it follows from their uid and how many times they have reset. The old name is still reserved while we
 * look, so the new one always differs from it. Returns "none" for a visitor with no name or gender yet,
 * "soon" if they change too fast.
 */
export function resetName(uid: string): Promise<Profile | "none" | "soon"> {
  return db.runTransaction(async (tx) => {
    const held = (await tx.get(holder(uid))).data();
    if (!held?.gender) return "none";
    const changedAt = Date.now();
    if (changedAt - (held.renamedAt ?? 0) < CHANGE_GAP_MS) return "soon";
    const gender = held.gender as Gender;
    const resets = ((held.resets as number | undefined) ?? 0) + 1;
    let name: string;
    for (let attempt = 0; ; attempt++) {
      name = nameCandidate(`${uid}:reset${resets}`, gender, attempt);
      if (!(await tx.get(reservation(name))).exists) break;
    }
    tx.delete(reservation(held.name as string));
    tx.create(reservation(name), { uid, createdAt: changedAt });
    tx.update(holder(uid), { name, resets, changedAt, renamedAt: changedAt });
    return { name, gender, changedAt };
  });
}

/**
 * Free names from a gender's list, picked at random, for a visitor to choose from. Nothing is reserved until
 * one is chosen, so it may be gone by then: see chooseName.
 */
export async function suggestNames(gender: Gender, count = 6): Promise<string[]> {
  const pool = buddhistNames[gender];
  // Look at twice as many as are wanted, to make up for those already taken.
  const picks = new Set<string>();
  while (picks.size < Math.min(count * 2, pool.length)) picks.add(pool[Math.floor(Math.random() * pool.length)]);
  const docs = await db.getAll(...[...picks].map(reservation));
  return docs
    .filter((d) => !d.exists)
    .map((d) => d.id)
    .slice(0, count);
}

/**
 * Gives the visitor the name they chose, whether it is their first one or replaces another, which is then
 * released. The caller checks that the name is on the gender's list. Returns "taken" if someone else holds it,
 * "soon" if they rename too fast.
 */
export function chooseName(uid: string, gender: Gender, name: string): Promise<Profile | "taken" | "soon"> {
  return db.runTransaction(async (tx) => {
    const held = (await tx.get(holder(uid))).data();
    if (held?.name === name && held.gender === gender) return profileFrom(held);
    const changedAt = Date.now();
    if (changedAt - (held?.renamedAt ?? 0) < CHANGE_GAP_MS) return "soon";
    const taken = (await tx.get(reservation(name))).data();
    if (taken && taken.uid !== uid) return "taken";
    if (held && held.name !== name) tx.delete(reservation(held.name as string));
    if (!taken) tx.create(reservation(name), { uid, createdAt: changedAt });
    tx.set(
      holder(uid),
      { name, gender, createdAt: held?.createdAt ?? changedAt, changedAt, renamedAt: changedAt },
      { merge: true },
    );
    return { name, gender, changedAt };
  });
}

/** The names and genders already held by these visitors. */
export async function profilesOf(uids: string[]): Promise<Map<string, Profile>> {
  if (!uids.length) return new Map();
  const docs = await db.getAll(...uids.map(holder));
  return new Map(
    docs.flatMap((d) => (d.exists ? [[d.id, profileFrom(d.data()!)]] : [])),
  );
}
