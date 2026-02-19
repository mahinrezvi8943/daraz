import {
  DocumentSnapshot,
  QueryConstraint,
  getDocs,
  limit,
  orderBy,
  query,
  startAfter,
  where,
} from "firebase/firestore";

import { invoicesCol, type InvoiceDoc } from "@/lib/db";

export type Invoice = InvoiceDoc & { id: string };

export async function listUserInvoices(uid: string, pageSize = 20): Promise<Invoice[]> {
  const qref = query(
    invoicesCol(),
    where("userId", "==", uid),
    orderBy("issuedAt", "desc"),
    limit(pageSize),
  );
  const snap = await getDocs(qref);
  return snap.docs.map((d) => ({ id: d.id, ...(d.data() as InvoiceDoc) }));
}

export async function listInvoicesPage({
  pageSize = 25,
  cursor,
}: {
  pageSize?: number;
  cursor?: DocumentSnapshot<InvoiceDoc> | null;
}): Promise<{ items: Invoice[]; nextCursor: DocumentSnapshot<InvoiceDoc> | null }> {
  const constraints: QueryConstraint[] = [orderBy("issuedAt", "desc")];
  if (cursor) constraints.push(startAfter(cursor));
  constraints.push(limit(pageSize));
  const qref = query(invoicesCol(), ...constraints);
  const snap = await getDocs(qref);
  const docs = snap.docs as DocumentSnapshot<InvoiceDoc>[];
  return {
    items: docs.map((d) => ({ id: d.id, ...(d.data() as InvoiceDoc) })),
    nextCursor: docs.length ? docs[docs.length - 1] : null,
  };
}
