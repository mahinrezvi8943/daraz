"use client";

import * as React from "react";
import type { DocumentSnapshot } from "firebase/firestore";
import { Timestamp } from "firebase/firestore";
import { useInfiniteQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { ORDER_STATUSES, type OrderStatus } from "@/lib/constants";
import { formatCurrency, formatDate } from "@/lib/format";
import { listOrdersPage } from "@/lib/firestore/admin";
import { deleteOrder, setOrderStatus, updateOrderDetails } from "@/lib/firestore/orders";
import type { OrderDoc } from "@/lib/db";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

type EditDraft = {
  id: string;
  status: OrderStatus;
  customerName: string;
  customerPhone: string;
  shippingAddress: string;
  shippingCity: string;
};

export function AdminOrdersClient() {
  const qc = useQueryClient();
  const [editing, setEditing] = React.useState<EditDraft | null>(null);

  const q = useInfiniteQuery({
    queryKey: ["admin-orders"],
    initialPageParam: null as DocumentSnapshot<OrderDoc> | null,
    queryFn: ({ pageParam }) => listOrdersPage({ cursor: pageParam, pageSize: 25 }),
    getNextPageParam: (last) => last.nextCursor,
  });

  const items = q.data?.pages.flatMap((p) => p.items) ?? [];

  const statusMut = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: OrderStatus }) =>
      setOrderStatus(id, status),
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ["admin-orders"] });
      toast.success("Order updated.");
    },
    onError: () => toast.error("Couldn’t update order."),
  });

  const editMut = useMutation({
    mutationFn: async (payload: EditDraft) =>
      updateOrderDetails(payload.id, {
        status: payload.status,
        customerName: payload.customerName.trim(),
        customerPhone: payload.customerPhone.trim(),
        shippingAddress: payload.shippingAddress.trim(),
        shippingCity: payload.shippingCity.trim(),
      }),
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ["admin-orders"] });
      setEditing(null);
      toast.success("Order details updated.");
    },
    onError: () => toast.error("Couldn’t update order details."),
  });

  const deleteMut = useMutation({
    mutationFn: async (id: string) => deleteOrder(id),
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ["admin-orders"] });
      toast.success("Order deleted.");
    },
    onError: () => toast.error("Couldn’t delete order."),
  });

  function openEditDialog(order: (typeof items)[number]) {
    setEditing({
      id: order.id,
      status: order.status,
      customerName: order.customer?.name ?? "",
      customerPhone: order.customer?.phone ?? "",
      shippingAddress: order.shipping?.address ?? "",
      shippingCity: order.shipping?.city ?? "",
    });
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Orders</h1>
        <p className="text-sm text-muted-foreground">
          Admin can read, edit, and delete orders.
        </p>
      </div>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Order</TableHead>
            <TableHead>Customer</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="text-right">Total</TableHead>
            <TableHead>Address</TableHead>
            <TableHead className="text-right">Created</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {q.isLoading ? (
            <TableRow>
              <TableCell colSpan={7} className="text-sm text-muted-foreground">
                Loading…
              </TableCell>
            </TableRow>
          ) : items.length ? (
            items.map((o) => {
              const createdAt =
                o.createdAt instanceof Timestamp ? o.createdAt.toDate() : new Date();
              return (
                <TableRow key={o.id}>
                  <TableCell className="font-medium">{o.id}</TableCell>
                  <TableCell className="max-w-[220px]">
                    <div className="truncate text-sm">{o.customer?.name ?? "—"}</div>
                    <div className="truncate text-xs text-muted-foreground">
                      {o.customer?.phone ?? o.customer?.email ?? o.userId}
                    </div>
                  </TableCell>
                  <TableCell>
                    <select
                      className="h-9 rounded-md border bg-background px-2 text-sm"
                      value={o.status}
                      onChange={(e) =>
                        statusMut.mutate({ id: o.id, status: e.target.value as OrderStatus })
                      }
                    >
                      {ORDER_STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </TableCell>
                  <TableCell className="text-right">{formatCurrency(o.total)}</TableCell>
                  <TableCell className="max-w-[220px] truncate text-sm text-muted-foreground">
                    {o.shipping?.address ? `${o.shipping.address}, ${o.shipping.city ?? ""}` : "—"}
                  </TableCell>
                  <TableCell className="text-right text-muted-foreground">
                    {formatDate(createdAt)}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-2">
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() => openEditDialog(o)}
                      >
                        Edit
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        variant="destructive"
                        disabled={deleteMut.isPending}
                        onClick={() => {
                          if (!window.confirm(`Delete order ${o.id}? This cannot be undone.`)) {
                            return;
                          }
                          deleteMut.mutate(o.id);
                        }}
                      >
                        Delete
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              );
            })
          ) : (
            <TableRow>
              <TableCell colSpan={7} className="text-sm text-muted-foreground">
                No orders.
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

      <Dialog
        open={Boolean(editing)}
        onOpenChange={(open) => {
          if (!open) setEditing(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Order</DialogTitle>
            <DialogDescription>Update customer, shipping, and status fields.</DialogDescription>
          </DialogHeader>

          {editing ? (
            <form
              className="grid gap-4"
              onSubmit={(e) => {
                e.preventDefault();
                const customerName = editing.customerName.trim();
                const customerPhone = editing.customerPhone.trim();
                const shippingAddress = editing.shippingAddress.trim();
                const shippingCity = editing.shippingCity.trim();

                if (!customerName || !customerPhone || !shippingAddress || !shippingCity) {
                  toast.error("All fields are required.");
                  return;
                }

                editMut.mutate({
                  ...editing,
                  customerName,
                  customerPhone,
                  shippingAddress,
                  shippingCity,
                });
              }}
            >
              <div className="grid gap-2">
                <Label htmlFor="order-status">Status</Label>
                <select
                  id="order-status"
                  className="h-9 rounded-md border bg-background px-2 text-sm"
                  value={editing.status}
                  onChange={(e) =>
                    setEditing((prev) =>
                      prev ? { ...prev, status: e.target.value as OrderStatus } : prev,
                    )
                  }
                >
                  {ORDER_STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid gap-2 sm:grid-cols-2">
                <div className="grid gap-2">
                  <Label htmlFor="customer-name">Customer name</Label>
                  <Input
                    id="customer-name"
                    value={editing.customerName}
                    onChange={(e) =>
                      setEditing((prev) =>
                        prev ? { ...prev, customerName: e.target.value } : prev,
                      )
                    }
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="customer-phone">Customer phone</Label>
                  <Input
                    id="customer-phone"
                    value={editing.customerPhone}
                    onChange={(e) =>
                      setEditing((prev) =>
                        prev ? { ...prev, customerPhone: e.target.value } : prev,
                      )
                    }
                  />
                </div>
              </div>

              <div className="grid gap-2 sm:grid-cols-2">
                <div className="grid gap-2">
                  <Label htmlFor="shipping-address">Shipping address</Label>
                  <Input
                    id="shipping-address"
                    value={editing.shippingAddress}
                    onChange={(e) =>
                      setEditing((prev) =>
                        prev ? { ...prev, shippingAddress: e.target.value } : prev,
                      )
                    }
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="shipping-city">Shipping city</Label>
                  <Input
                    id="shipping-city"
                    value={editing.shippingCity}
                    onChange={(e) =>
                      setEditing((prev) =>
                        prev ? { ...prev, shippingCity: e.target.value } : prev,
                      )
                    }
                  />
                </div>
              </div>

              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setEditing(null)}
                  disabled={editMut.isPending}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={editMut.isPending}>
                  {editMut.isPending ? "Saving…" : "Save changes"}
                </Button>
              </DialogFooter>
            </form>
          ) : null}
        </DialogContent>
      </Dialog>
    </div>
  );
}
