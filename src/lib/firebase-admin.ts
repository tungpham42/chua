import "server-only";
import { cert, getApps, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { getFirestore } from "firebase-admin/firestore";
import { isFamilyEmail } from "./family";

const app = getApps()[0] ?? initializeApp({
  credential: cert({
    projectId: process.env.FIREBASE_ADMIN_PROJECT_ID,
    clientEmail: process.env.FIREBASE_ADMIN_CLIENT_EMAIL,
    privateKey: process.env.FIREBASE_ADMIN_PRIVATE_KEY?.replace(/\\n/g, "\n"),
  }),
});
export const adminAuth = getAuth(app);
export const db = getFirestore(app);

export async function verifyRequest(req: Request) {
  const token = req.headers.get("authorization")?.replace("Bearer ", "");
  if (!token) return null;
  try { return await adminAuth.verifyIdToken(token); } catch { return null; }
}

/** The courtyard is only for anonymous accounts: anyone signed in another way is refused. */
export async function verifyAnonymous(req: Request) {
  const user = await verifyRequest(req);
  return user?.firebase.sign_in_provider === "anonymous" ? user : null;
}

/**
 * The admin must be a family member signed in with Google, whose email Google has verified:
 * a matching email alone is not enough. Revoked or disabled accounts are refused.
 */
export async function verifyAdmin(req: Request) {
  const token = req.headers.get("authorization")?.replace("Bearer ", "");
  if (!token) return null;
  try {
    const user = await adminAuth.verifyIdToken(token, true);
    return user.email_verified &&
      user.firebase.sign_in_provider === "google.com" &&
      isFamilyEmail(user.email)
      ? user
      : null;
  } catch {
    return null;
  }
}
