import type { NextApiRequest, NextApiResponse } from "next";

import {
  SESSION_COOKIE_EXPIRES_DAYS,
  SESSION_COOKIE_NAME,
  SESSION_EXPIRES_IN_MS,
} from "@/lib/auth/config";
import { getAdminAuth } from "@/lib/firebase/admin";

function serializeCookie(
  name: string,
  value: string,
  opts: {
    maxAge?: number;
    path?: string;
    httpOnly?: boolean;
    secure?: boolean;
    sameSite?: "Lax" | "Strict" | "None";
  }
) {
  const enc = encodeURIComponent;
  const parts = [`${name}=${enc(value)}`];
  if (opts.maxAge !== undefined) parts.push(`Max-Age=${opts.maxAge}`);
  parts.push(`Path=${opts.path ?? "/"}`);
  if (opts.httpOnly) parts.push("HttpOnly");
  if (opts.secure) parts.push("Secure");
  if (opts.sameSite) parts.push(`SameSite=${opts.sameSite}`);
  return parts.join("; ");
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method === "GET") {
    return res.status(405).json({ error: "Method Not Allowed" });
  }

  if (req.method === "DELETE") {
    res.setHeader(
      "Set-Cookie",
      serializeCookie(SESSION_COOKIE_NAME, "", {
        maxAge: 0,
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "Lax",
      })
    );
    return res.status(200).json({ ok: true });
  }

  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method Not Allowed" });
  }

  const idToken =
    typeof req.body?.idToken === "string" ? (req.body.idToken as string) : null;
  if (!idToken) return res.status(400).json({ error: "Missing idToken" });

  if (!process.env.FIREBASE_SERVICE_ACCOUNT_KEY) {
    return res.status(500).json({
      error: "Server auth not configured (missing FIREBASE_SERVICE_ACCOUNT_KEY)",
    });
  }

  const expiresIn = SESSION_EXPIRES_IN_MS;
  const sessionCookie = await getAdminAuth().createSessionCookie(idToken, {
    expiresIn,
  });

  res.setHeader(
    "Set-Cookie",
    serializeCookie(SESSION_COOKIE_NAME, sessionCookie, {
      maxAge: Math.floor(expiresIn / 1000),
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "Lax",
    })
  );

  return res.status(200).json({ ok: true, expiresDays: SESSION_COOKIE_EXPIRES_DAYS });
}

