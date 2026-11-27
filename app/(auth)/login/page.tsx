"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";

import {
  GoogleAuthProvider,
  signInWithEmailAndPassword,
  signInWithPopup,
} from "firebase/auth";

import { getFirebaseAuth } from "@/lib/firebase/client";

async function createSession(idToken: string) {
  const res = await fetch("/api/auth/session", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ idToken }),
  });
  if (!res.ok) {
    const data = (await res.json().catch(() => null)) as null | {
      error?: string;
    };
    throw new Error(data?.error || "Failed to create session");
  }
}

export default function LoginPage() {
  const router = useRouter();
  const auth = useMemo(() => getFirebaseAuth(), []);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const firebaseMissing = !auth;

  async function onEmailLogin(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!auth) return;

    setBusy(true);
    try {
      const cred = await signInWithEmailAndPassword(auth, email, password);
      const idToken = await cred.user.getIdToken();
      await createSession(idToken);
      router.push("/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed");
    } finally {
      setBusy(false);
    }
  }

  async function onGoogleLogin() {
    setError(null);
    if (!auth) return;

    setBusy(true);
    try {
      const provider = new GoogleAuthProvider();
      const cred = await signInWithPopup(auth, provider);
      const idToken = await cred.user.getIdToken();
      await createSession(idToken);
      router.push("/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Google login failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="rounded-xl bg-white p-6 shadow-sm ring-1 ring-black/5">
      <h1 className="text-xl font-extrabold tracking-tight">Login</h1>
      <p className="mt-2 text-sm text-neutral-600">
        Sign in to access your dashboard.
      </p>

      {firebaseMissing ? (
        <div className="mt-4 rounded-lg bg-amber-50 p-4 text-sm text-amber-900 ring-1 ring-amber-200">
          Firebase isn’t configured. Fill in `.env.local` using
          `.env.local.example`, then restart `npm run dev`.
        </div>
      ) : null}

      {error ? (
        <div className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700 ring-1 ring-red-200">
          {error}
        </div>
      ) : null}

      <form className="mt-5 space-y-3" onSubmit={onEmailLogin}>
        <div>
          <label className="text-sm font-semibold" htmlFor="email">
            Email
          </label>
          <input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="mt-1 w-full rounded-lg border border-black/10 bg-neutral-50 px-3 py-2 text-sm outline-none ring-orange-500/20 focus:ring-4"
            placeholder="you@example.com"
            required
            disabled={busy || firebaseMissing}
          />
        </div>
        <div>
          <label className="text-sm font-semibold" htmlFor="password">
            Password
          </label>
          <input
            id="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="mt-1 w-full rounded-lg border border-black/10 bg-neutral-50 px-3 py-2 text-sm outline-none ring-orange-500/20 focus:ring-4"
            placeholder="••••••••"
            required
            disabled={busy || firebaseMissing}
          />
        </div>

        <button
          type="submit"
          className="w-full rounded-lg bg-neutral-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-neutral-800 disabled:opacity-60"
          disabled={busy || firebaseMissing}
        >
          {busy ? "Signing in..." : "Login"}
        </button>
      </form>

      <div className="mt-4">
        <button
          type="button"
          className="w-full rounded-lg border border-black/10 bg-white px-4 py-2.5 text-sm font-semibold hover:bg-neutral-50 disabled:opacity-60"
          onClick={onGoogleLogin}
          disabled={busy || firebaseMissing}
        >
          Continue with Google
        </button>
      </div>

      <p className="mt-5 text-sm text-neutral-600">
        No account?{" "}
        <Link href="/signup" className="font-semibold hover:underline">
          Create one
        </Link>
        .
      </p>
    </div>
  );
}
