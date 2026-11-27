import "server-only";

import {
  getApps,
  initializeApp,
  cert,
  type App,
  type ServiceAccount,
} from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { getFirestore } from "firebase-admin/firestore";

function requireEnv(name: string) {
  const value = process.env[name];
  if (!value) throw new Error(`Missing required env var: ${name}`);
  return value;
}

export function getFirebaseAdminApp(): App {
  if (getApps().length) return getApps()[0]!;

  const serviceAccountKeyJson = requireEnv("FIREBASE_SERVICE_ACCOUNT_KEY");

  let serviceAccount: unknown;
  try {
    serviceAccount = JSON.parse(serviceAccountKeyJson);
  } catch {
    throw new Error(
      "Invalid FIREBASE_SERVICE_ACCOUNT_KEY: expected JSON string (single line)."
    );
  }

  if (!serviceAccount || typeof serviceAccount !== "object") {
    throw new Error(
      "Invalid FIREBASE_SERVICE_ACCOUNT_KEY: expected JSON object."
    );
  }

  return initializeApp({
    credential: cert(serviceAccount as ServiceAccount),
  });
}

export function getAdminAuth() {
  return getAuth(getFirebaseAdminApp());
}

export function getAdminDb() {
  return getFirestore(getFirebaseAdminApp());
}
