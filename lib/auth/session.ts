import "server-only";

import type { DecodedIdToken } from "firebase-admin/auth";
import { cookies } from "next/headers";

import { SESSION_COOKIE_NAME } from "./config";
import { getAdminAuth } from "@/lib/firebase/admin";

export type SessionUser = DecodedIdToken;

export async function getSessionCookieValue(): Promise<string | null> {
  const cookieStore = await cookies();
  return cookieStore.get(SESSION_COOKIE_NAME)?.value ?? null;
}

export async function getCurrentUser(): Promise<SessionUser | null> {
  if (process.env.NEXT_PHASE === "phase-production-build") return null;

  const sessionCookie = await getSessionCookieValue();
  if (!sessionCookie) return null;

  try {
    return await getAdminAuth().verifySessionCookie(sessionCookie, true);
  } catch {
    return null;
  }
}
