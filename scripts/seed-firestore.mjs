import { getFirestore } from "firebase-admin/firestore";
import { initializeApp, cert, getApps } from "firebase-admin/app";

const serviceAccountKeyJson = process.env.FIREBASE_SERVICE_ACCOUNT_KEY;
if (!serviceAccountKeyJson) {
  console.error("Missing FIREBASE_SERVICE_ACCOUNT_KEY in environment.");
  process.exit(1);
}

let serviceAccount;
try {
  serviceAccount = JSON.parse(serviceAccountKeyJson);
} catch {
  console.error("Invalid FIREBASE_SERVICE_ACCOUNT_KEY (expected JSON string).");
  process.exit(1);
}

if (!getApps().length) {
  initializeApp({ credential: cert(serviceAccount) });
}

const db = getFirestore();

const categories = [
  { id: "electronics", title: "Electronics", sort: 1 },
  { id: "fashion", title: "Fashion", sort: 2 },
  { id: "groceries", title: "Groceries", sort: 3 },
  { id: "beauty", title: "Health & Beauty", sort: 4 },
  { id: "home", title: "Home & Lifestyle", sort: 5 },
];

const products = [
  {
    id: "wireless-earbuds",
    title: "Wireless Earbuds (BT 5.3)",
    categoryId: "electronics",
    price: 1299,
    originalPrice: 1999,
    active: true,
  },
  {
    id: "power-bank-20000",
    title: "Power Bank 20,000mAh",
    categoryId: "electronics",
    price: 2199,
    originalPrice: 2999,
    active: true,
  },
  {
    id: "cotton-tshirt",
    title: "Cotton T‑Shirt (Unisex)",
    categoryId: "fashion",
    price: 599,
    originalPrice: 899,
    active: true,
  },
  {
    id: "skincare-set",
    title: "Skincare Set (3‑step)",
    categoryId: "beauty",
    price: 1899,
    originalPrice: 2499,
    active: true,
  },
];

async function upsert(collection, doc) {
  await db.collection(collection).doc(doc.id).set(doc, { merge: true });
}

await Promise.all(categories.map((c) => upsert("categories", c)));
await Promise.all(products.map((p) => upsert("products", p)));

console.log("Seed complete:");
console.log(`- categories: ${categories.length}`);
console.log(`- products: ${products.length}`);

