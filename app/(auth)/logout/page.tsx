"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";

import { signOut } from "firebase/auth";
import { getFirebaseAuth } from "@/lib/firebase/client";

export default function LogoutPage() {
  const router = useRouter();
  const auth = useMemo(() => getFirebaseAuth(), []);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function run() {
      try {
        if (auth) await signOut(auth);
        await fetch("/api/auth/session", { method: "DELETE" });
        if (!cancelled) router.replace("/");
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Logout failed");
        }
      }
    }

    run();
    return () => {
      cancelled = true;
    };
  }, [auth, router]);

  return (
    <div className="rounded-xl bg-white p-6 shadow-sm ring-1 ring-black/5">
      <h1 className="text-xl font-extrabold tracking-tight">Signing out…</h1>
      {error ? (
        <p className="mt-3 text-sm text-red-700">{error}</p>
      ) : (
        <p className="mt-3 text-sm text-neutral-600">
          You’ll be redirected to home.
        </p>
      )}
    </div>
  );
}

