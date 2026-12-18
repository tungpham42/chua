import type { User } from "firebase/auth";

/** The Google accounts allowed to view the family page (/gia-dinh), in lower case. */
export const FAMILY_EMAILS = [
  "tung.42@gmail.com",
  "hh5136993@gmail.com",
  "truongpham1997@gmail.com",
];

/** A matching email alone is not enough: Google must be the one vouching for it. */
export const isFamily = (user: User) =>
  user.emailVerified &&
  user.providerData.some((p) => p.providerId === "google.com") &&
  FAMILY_EMAILS.includes(user.email?.toLowerCase() ?? "");
