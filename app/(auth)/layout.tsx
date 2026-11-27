import Link from "next/link";

export default function AuthLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="min-h-screen bg-neutral-100 text-neutral-900">
      <header className="mx-auto flex max-w-lg items-center justify-between px-4 py-6">
        <Link href="/" className="text-lg font-extrabold tracking-tight">
          <span className="text-neutral-900">daraz</span>
          <span className="text-neutral-400"> · demo</span>
        </Link>
      </header>
      <main className="mx-auto max-w-lg px-4 pb-12">{children}</main>
    </div>
  );
}

