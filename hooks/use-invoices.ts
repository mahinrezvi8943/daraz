"use client";

import { useQuery } from "@tanstack/react-query";

import { useAuth } from "@/hooks/use-auth";
import { listUserInvoices } from "@/lib/firestore/invoices";

export function useInvoices() {
  const { profile } = useAuth();
  const uid = profile?.uid;

  return useQuery({
    enabled: Boolean(uid),
    queryKey: ["invoices", uid],
    queryFn: () => listUserInvoices(uid!),
  });
}
