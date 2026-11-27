import { getCurrentUser } from "@/lib/auth/session";

export default async function DashboardPage() {
  const user = await getCurrentUser();

  return (
    <div className="grid gap-4">
      <div className="rounded-xl bg-white p-6 shadow-sm ring-1 ring-black/5">
        <h1 className="text-2xl font-extrabold tracking-tight">Dashboard</h1>
        <p className="mt-2 text-sm text-neutral-600">
          Firebase session-cookie auth is working if you can see this page.
        </p>
      </div>

      <div className="rounded-xl bg-white p-6 shadow-sm ring-1 ring-black/5">
        <p className="text-sm font-semibold text-neutral-900">Signed in as</p>
        <pre className="mt-3 overflow-auto rounded-lg bg-neutral-950 p-4 text-xs text-neutral-100">
          {JSON.stringify(
            {
              uid: user?.uid ?? null,
              email: user?.email ?? null,
              name: user?.name ?? null,
              picture: user?.picture ?? null,
            },
            null,
            2
          )}
        </pre>
      </div>
    </div>
  );
}

