"use client";

import Link from "next/link";
import { FileText } from "lucide-react";
import { Timestamp } from "firebase/firestore";
import { toast } from "sonner";
import * as React from "react";

import { useAuth } from "@/hooks/use-auth";
import { useInvoices } from "@/hooks/use-invoices";
import type { Invoice } from "@/lib/firestore/invoices";
import { formatCurrency, formatDate } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export function InvoicesPageClient() {
  const { firebaseUser } = useAuth();
  const invoices = useInvoices();
  const [sendingId, setSendingId] = React.useState<string | null>(null);

  function invoiceText(inv: Invoice) {
    const issuedAt = inv.issuedAt instanceof Timestamp ? inv.issuedAt.toDate() : new Date();
    const lines: string[] = [];
    lines.push(`Invoice ${inv.id}`);
    lines.push(`Order ${inv.orderId}`);
    lines.push(`Issued ${issuedAt.toLocaleString()}`);
    lines.push("");
    lines.push("Items:");
    for (const item of inv.items) {
      lines.push(`- ${item.title} x${item.qty}: ${formatCurrency(item.price * item.qty)}`);
    }
    lines.push("");
    lines.push(`Total: ${formatCurrency(inv.total)}`);
    lines.push("");
    lines.push("Customer:");
    lines.push(inv.customer?.name || "Customer");
    lines.push(inv.customer?.email || firebaseUser?.email || "No email");
    lines.push(inv.customer?.phone || "N/A");
    lines.push("");
    lines.push("Shipping:");
    lines.push(inv.shipping?.address || "N/A");
    lines.push(inv.shipping?.city || "N/A");
    return lines.join("\n");
  }

  function downloadInvoice(inv: Invoice) {
    const content = invoiceText(inv);
    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `invoice-${inv.id}.txt`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  async function sendInvoiceEmail(inv: Invoice) {
    const email = inv.customer?.email || firebaseUser?.email;
    if (!email) {
      toast.error("No email found for this invoice.");
      return;
    }

    setSendingId(inv.id);
    try {
      const resp = await fetch("/api/invoices/email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderId: inv.orderId,
          total: inv.total,
          items: inv.items,
          customer: {
            name: inv.customer?.name || "Customer",
            email,
            phone: inv.customer?.phone || "N/A",
          },
          shipping: {
            address: inv.shipping?.address || "N/A",
            city: inv.shipping?.city || "N/A",
          },
        }),
      });

      if (!resp.ok) {
        const body = (await resp.json().catch(() => null)) as { error?: string } | null;
        throw new Error(body?.error || "Failed to send invoice email.");
      }
      toast.success("Invoice email sent.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to send invoice email.");
    } finally {
      setSendingId(null);
    }
  }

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
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="text-xs text-muted-foreground">Order {inv.orderId}</div>
                    <div className="flex gap-2">
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() => downloadInvoice(inv)}
                      >
                        Download invoice
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        disabled={sendingId === inv.id}
                        onClick={() => sendInvoiceEmail(inv)}
                      >
                        {sendingId === inv.id ? "Sending..." : "Send invoice email"}
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
