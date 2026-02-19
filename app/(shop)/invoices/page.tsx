import { Suspense } from "react";
import { InvoicesPageClient } from "@/components/shop/invoices-page-client";
import { AuthGuard } from "@/components/auth/auth-guard";

export default function InvoicesPage() {
  return (
    <AuthGuard>
      <Suspense fallback={<div className="text-sm text-muted-foreground">Loading...</div>}>
        <InvoicesPageClient />
      </Suspense>
    </AuthGuard>
  );
}
