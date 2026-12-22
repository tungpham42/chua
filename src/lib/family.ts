import type { User } from "firebase/auth";

/** The Google accounts allowed to view the family page (/gia-dinh), in lower case. */
export const FAMILY_EMAILS = [
  "tung.42@gmail.com",
  "hh5136993@gmail.com",
  "truongpham1997@gmail.com",
  "nguyentrangbmt16@gmail.com",
];

/** Whether this email is on the family list (case-insensitive). */
export const isFamilyEmail = (email?: string | null) =>
  FAMILY_EMAILS.includes(email?.toLowerCase() ?? "");

/**
 * A matching email alone is not enough: Google must be the one vouching for it.
 * The family page and the admin panel both let in exactly these accounts; the server-side
 * counterpart for the admin API is `verifyAdmin` in `firebase-admin.ts`.
 */
export const isFamily = (user: User) =>
  user.emailVerified &&
  user.providerData.some((p) => p.providerId === "google.com") &&
  isFamilyEmail(user.email);
