"use client";

import Link from "next/link";
import { FileText } from "lucide-react";
import { Timestamp } from "firebase/firestore";

import { useInvoices } from "@/hooks/use-invoices";
import { formatCurrency, formatDate } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export function InvoicesPageClient() {
  const invoices = useInvoices();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Invoices</h1>
          <p className="text-sm text-muted-foreground">
            Invoices issued to your account.
          </p>
        </div>
        <Button asChild variant="outline">
          <Link href="/orders">View orders</Link>
        </Button>
      </div>

      {invoices.isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-28 w-full" />
          ))}
        </div>
      ) : !invoices.data?.length ? (
        <Card>
          <CardContent className="p-8 text-center">
            <div className="text-sm font-semibold">No invoices yet</div>
            <div className="mt-1 text-sm text-muted-foreground">
              Complete a checkout and your invoice will appear here.
            </div>
            <div className="mt-4 flex justify-center">
              <Button asChild>
                <Link href="/products">Browse products</Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {invoices.data.map((inv) => {
            const issuedAt =
              inv.issuedAt instanceof Timestamp ? inv.issuedAt.toDate() : new Date();
            return (
              <Card key={inv.id}>
                <CardContent className="space-y-3 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <FileText className="h-4 w-4 text-muted-foreground" />
                      <div className="text-sm font-semibold">Invoice {inv.id}</div>
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {formatDate(issuedAt)}
                    </div>
                  </div>
                  <div className="space-y-2 text-sm">
                    {inv.items.map((i) => (
                      <div key={i.productId} className="flex items-center justify-between">
                        <div className="min-w-0 truncate">
                          {i.title}{" "}
                          <span className="text-muted-foreground">×{i.qty}</span>
                        </div>
                        <div className="font-medium">
                          {formatCurrency(i.price * i.qty)}
                        </div>
                      </div>
                    ))}
                    <div className="flex items-center justify-between border-t pt-2">
                      <span className="text-sm text-muted-foreground">Total</span>
                      <span className="text-base font-semibold">
                        {formatCurrency(inv.total)}
                      </span>
                    </div>
                  </div>
                  <div className="text-sm text-muted-foreground">
                    {inv.customer?.name ? (
                      <div className="font-medium text-foreground">{inv.customer.name}</div>
                    ) : null}
                    {inv.customer?.phone ? <div>{inv.customer.phone}</div> : null}
                    {inv.customer?.email ? <div>{inv.customer.email}</div> : null}
                    {inv.shipping?.address ? <div>{inv.shipping.address}</div> : null}
                    {inv.shipping?.city ? <div>{inv.shipping.city}</div> : null}
                  </div>
                  <div className="text-xs text-muted-foreground">Order {inv.orderId}</div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
