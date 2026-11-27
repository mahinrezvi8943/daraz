import type { NextApiRequest, NextApiResponse } from "next";

import { SESSION_COOKIE_NAME } from "@/lib/auth/config";
import { getAdminAuth } from "@/lib/firebase/admin";

function readCookie(req: NextApiRequest, name: string): string | null {
  const header = req.headers.cookie;
  if (!header) return null;

  const target = `${name}=`;
  for (const part of header.split(";")) {
    const trimmed = part.trim();
    if (trimmed.startsWith(target)) {
      return decodeURIComponent(trimmed.slice(target.length));
    }
  }
  return null;
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "GET") {
    return res.status(405).json({ error: "Method Not Allowed" });
  }

  const sessionCookie = readCookie(req, SESSION_COOKIE_NAME);
  if (!sessionCookie) return res.status(401).json({ user: null });

  if (!process.env.FIREBASE_SERVICE_ACCOUNT_KEY) {
    return res.status(500).json({
      error: "Server auth not configured (missing FIREBASE_SERVICE_ACCOUNT_KEY)",
    });
  }

  const user = await getAdminAuth()
    .verifySessionCookie(sessionCookie, true)
    .catch(() => null);
  if (!user) return res.status(401).json({ user: null });

  return res.status(200).json({
    user: {
      uid: user.uid,
      email: user.email ?? null,
      name: user.name ?? null,
      picture: user.picture ?? null,
    },
  });
}

