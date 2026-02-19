"use client";

import * as React from "react";
import type { DocumentSnapshot } from "firebase/firestore";
import { Timestamp } from "firebase/firestore";
import { useInfiniteQuery } from "@tanstack/react-query";

import { formatCurrency, formatDate } from "@/lib/format";
import { listInvoicesPage } from "@/lib/firestore/invoices";
import type { InvoiceDoc } from "@/lib/db";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

export function AdminInvoicesClient() {
  const q = useInfiniteQuery({
    queryKey: ["admin-invoices"],
    initialPageParam: null as DocumentSnapshot<InvoiceDoc> | null,
    queryFn: ({ pageParam }) => listInvoicesPage({ cursor: pageParam, pageSize: 25 }),
    getNextPageParam: (last) => last.nextCursor,
  });

  const items = q.data?.pages.flatMap((p) => p.items) ?? [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Invoices</h1>
        <p className="text-sm text-muted-foreground">
          Issued invoices across all customer accounts.
        </p>
      </div>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Invoice</TableHead>
            <TableHead>Customer</TableHead>
            <TableHead className="text-right">Total</TableHead>
            <TableHead className="text-right">Issued</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {q.isLoading ? (
            <TableRow>
              <TableCell colSpan={4} className="text-sm text-muted-foreground">
                Loading…
              </TableCell>
            </TableRow>
          ) : items.length ? (
            items.map((inv) => {
              const issuedAt =
                inv.issuedAt instanceof Timestamp ? inv.issuedAt.toDate() : new Date();
              return (
                <TableRow key={inv.id}>
                  <TableCell className="font-medium">{inv.id}</TableCell>
                  <TableCell className="max-w-[220px]">
                    <div className="truncate text-sm">{inv.customer?.name ?? "—"}</div>
                    <div className="truncate text-xs text-muted-foreground">
                      {inv.customer?.phone ?? inv.customer?.email ?? inv.userId}
                    </div>
                  </TableCell>
                  <TableCell className="text-right">{formatCurrency(inv.total)}</TableCell>
                  <TableCell className="text-right text-muted-foreground">
                    {formatDate(issuedAt)}
                  </TableCell>
                </TableRow>
              );
            })
          ) : (
            <TableRow>
              <TableCell colSpan={4} className="text-sm text-muted-foreground">
                No invoices.
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>

      <div className="flex justify-center">
        {q.hasNextPage ? (
          <Button
            variant="outline"
            disabled={q.isFetchingNextPage}
            onClick={() => q.fetchNextPage()}
          >
            {q.isFetchingNextPage ? "Loading…" : "Load more"}
          </Button>
        ) : null}
      </div>
    </div>
  );
}
