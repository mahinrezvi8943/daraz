import {
  Timestamp,
  doc,
  getDoc,
  getDocs,
  limit,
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
  batch.set(cartDoc(uid), { items: [] }, { merge: true });
  await batch.commit();

  try {
    await setDoc(invoiceDoc(orderRef.id), invoiceData);
  } catch (err) {
    // Invoice creation should not block order placement.
    console.warn("Invoice write failed for order", orderRef.id, err);
  }

  return orderRef.id;
}

export async function listUserOrders(uid: string, pageSize = 20): Promise<Order[]> {
  const qref = query(ordersCol(), where("userId", "==", uid), limit(Math.max(pageSize, 50)));
  const snap = await getDocs(qref);
  const items = snap.docs.map((d) => ({ id: d.id, ...(d.data() as OrderDoc) }));
  return items
    .sort((a, b) => {
      const aMs = a.createdAt instanceof Timestamp ? a.createdAt.toMillis() : 0;
      const bMs = b.createdAt instanceof Timestamp ? b.createdAt.toMillis() : 0;
      return bMs - aMs;
    })
    .slice(0, pageSize);
}

export async function setOrderStatus(id: string, status: OrderStatus) {
  await updateDoc(orderDoc(id), { status });
}

export async function updateOrderDetails(
  id: string,
  payload: {
    status: OrderStatus;
    customerName: string;
    customerPhone: string;
    shippingAddress: string;
    shippingCity: string;
  },
) {
  await updateDoc(orderDoc(id), {
    status: payload.status,
    "customer.name": payload.customerName,
    "customer.phone": payload.customerPhone,
    "shipping.address": payload.shippingAddress,
    "shipping.city": payload.shippingCity,
  });

  try {
    await updateDoc(invoiceDoc(id), {
      "customer.name": payload.customerName,
      "customer.phone": payload.customerPhone,
      "shipping.address": payload.shippingAddress,
      "shipping.city": payload.shippingCity,
    });
  } catch (err) {
    // Keep order updates successful even if invoice doc is missing/inaccessible.
    console.warn("Invoice update skipped for order", id, err);
  }
}

export async function deleteOrder(id: string) {
  const { db } = getFirebaseClient();
  const batch = writeBatch(db);
  batch.delete(orderDoc(id));
  batch.delete(invoiceDoc(id));
  await batch.commit();
}
