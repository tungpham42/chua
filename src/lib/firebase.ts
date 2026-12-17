import { getApp, getApps, initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";

const config = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};
const named = (name: string) =>
  getApps().some((a) => a.name === name) ? getApp(name) : initializeApp(config, name);

export const auth = getAuth(named("[DEFAULT]"));

/**
 * The family's Google sign-in is kept in its own app, so that it never replaces the visitor's
 * anonymous account (the courtyard refuses any other kind) or the admin's.
 */
export const familyAuth = getAuth(named("family"));
