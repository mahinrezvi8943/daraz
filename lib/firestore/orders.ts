import {
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from "firebase/firestore";

import {
  cartDoc,
  invoiceDoc,
  orderDoc,
  ordersCol,
  type CartDoc,
  type InvoiceDoc,
  type OrderDoc,
} from "@/lib/db";
import { getFirebaseClient } from "@/lib/firebase";
import type { OrderStatus } from "@/lib/constants";

export type Order = OrderDoc & { id: string };

export async function placeOrder(
  uid: string,
  details: {
    fullName: string;
    address: string;
    city: string;
    phone: string;
    email: string | null;
  },
): Promise<string> {
  const { db } = getFirebaseClient();
  const cartSnap = await getDoc(cartDoc(uid));
  const cart = cartSnap.exists() ? (cartSnap.data() as CartDoc) : { items: [] };
  const total = cart.items.reduce((sum, i) => sum + i.price * i.qty, 0);

  const orderRef = doc(ordersCol());
  const issuedAt = serverTimestamp();
  const orderData: OrderDoc = {
    userId: uid,
    items: cart.items,
    total,
    status: "pending",
    customer: {
      name: details.fullName,
      email: details.email,
      phone: details.phone,
    },
    shipping: {
      address: details.address,
      city: details.city,
    },
    createdAt: issuedAt,
  };

  const invoiceData: InvoiceDoc = {
    orderId: orderRef.id,
    userId: uid,
    items: cart.items,
    total,
    customer: orderData.customer,
    shipping: orderData.shipping,
    issuedAt,
  };

  const batch = writeBatch(db);
  batch.set(orderRef, orderData);
  batch.set(invoiceDoc(orderRef.id), invoiceData);
  batch.set(cartDoc(uid), { items: [] }, { merge: true });
  await batch.commit();
  return orderRef.id;
}

export async function listUserOrders(uid: string, pageSize = 20): Promise<Order[]> {
  const qref = query(
    ordersCol(),
    where("userId", "==", uid),
    orderBy("createdAt", "desc"),
    limit(pageSize),
  );
  const snap = await getDocs(qref);
  return snap.docs.map((d) => ({ id: d.id, ...(d.data() as OrderDoc) }));
}

export async function setOrderStatus(id: string, status: OrderStatus) {
  await updateDoc(orderDoc(id), { status });
}
