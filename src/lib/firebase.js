"use client";

import { initializeApp, getApps } from "firebase/app";
import { getAuth } from "firebase/auth";
import { FIREBASE_PROJECT } from "./firebase-project";

// Client-side Firebase config. These are NEXT_PUBLIC_* variables, baked into the
// bundle during `next build`, so they must be set as BUILD variables in the
// Cloudflare Workers Builds settings (qubittools-dev and qubittools-prod).
//
// The API key is deliberately NOT written in this file: GitHub secret scanning
// flags any Google API key committed to the repo. Without NEXT_PUBLIC_FIREBASE_API_KEY at build time,
// firebaseEnabled is false and sign-in is simply unavailable (it does not crash).
// The other values below are plain project identifiers, not secrets, so they keep
// their defaults.
const config = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN || "bookqubit-app.firebaseapp.com",
  projectId: FIREBASE_PROJECT,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID || "1:826218899536:web:ea1004328068c3a1010955",
};

export const firebaseEnabled = Boolean(config.apiKey && config.projectId);

export function getFirebaseAuth() {
  if (!firebaseEnabled) return null;
  const app = getApps()[0] || initializeApp(config);
  return getAuth(app);
}
