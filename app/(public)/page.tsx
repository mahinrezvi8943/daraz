import Image from "next/image";
import Link from "next/link";

type Product = {
  id: string;
  title: string;
  price: number;
  originalPrice?: number;
  badge?: string;
  imageSrc: string;
};

const BRAND = {
  orange: "#f85606",
  orangeDark: "#e24b05",
};

const categories = [
  "Groceries & Pets",
  "Health & Beauty",
  "Men's Fashion",
  "Women's Fashion",
  "Mother & Baby",
  "Home & Lifestyle",
  "Electronic Devices",
  "Electronic Accessories",
  "TV & Home Appliances",
  "Sports & Outdoor",
  "Watches, Bags & Jewellery",
  "Automotive & Motorbike",
];

const flashSale: Product[] = [
  {
    id: "fs-1",
    title: "Wireless Earbuds (BT 5.3)",
    price: 1299,
    originalPrice: 1999,
    badge: "Flash",
    imageSrc: "/globe.svg",
  },
  {
    id: "fs-2",
    title: "Power Bank 20,000mAh",
    price: 2199,
    originalPrice: 2999,
    badge: "Hot",
    imageSrc: "/window.svg",
  },
  {
    id: "fs-3",
    title: "Non‑stick Fry Pan 28cm",
    price: 999,
    originalPrice: 1499,
    imageSrc: "/file.svg",
  },
  {
    id: "fs-4",
    title: "Cotton T‑Shirt (Unisex)",
    price: 599,
    originalPrice: 899,
    imageSrc: "/window.svg",
  },
  {
    id: "fs-5",
    title: "LED Desk Lamp (3 Modes)",
    price: 799,
    originalPrice: 1199,
    imageSrc: "/globe.svg",
  },
  {
    id: "fs-6",
    title: "Stainless Steel Water Bottle",
    price: 699,
    originalPrice: 999,
    imageSrc: "/file.svg",
  },
];

const justForYou: Product[] = [
  {
    id: "jf-1",
    title: "Running Shoes (Breathable)",
    price: 3499,
    originalPrice: 4999,
    badge: "Free Delivery",
    imageSrc: "/window.svg",
  },
  {
    id: "jf-2",
    title: "Smart Watch (AMOLED)",
    price: 5299,
    originalPrice: 6999,
    badge: "Official",
    imageSrc: "/globe.svg",
  },
  {
    id: "jf-3",
    title: "Air Fryer 4L",
    price: 7999,
    originalPrice: 9999,
    imageSrc: "/file.svg",
  },
  {
    id: "jf-4",
    title: "Skincare Set (3‑step)",
    price: 1899,
    originalPrice: 2499,
    badge: "Top Rated",
    imageSrc: "/globe.svg",
  },
  {
    id: "jf-5",
    title: "Bluetooth Speaker (Bass)",
    price: 1599,
    originalPrice: 2299,
    imageSrc: "/window.svg",
  },
  {
    id: "jf-6",
    title: "Kitchen Knife Set (5 pcs)",
    price: 1299,
    originalPrice: 1799,
    imageSrc: "/file.svg",
  },
  {
    id: "jf-7",
    title: "Backpack (Water Resistant)",
    price: 1199,
    originalPrice: 1699,
    imageSrc: "/window.svg",
  },
  {
    id: "jf-8",
    title: "Phone Case (Shockproof)",
    price: 249,
    originalPrice: 399,
    imageSrc: "/globe.svg",
  },
];

function formatPrice(price: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "BDT",
    maximumFractionDigits: 0,
  }).format(price);
}

function percentOff(price: number, originalPrice?: number) {
  if (!originalPrice || originalPrice <= price) return null;
  return Math.round(((originalPrice - price) / originalPrice) * 100);
}

function Icon({
  name,
  className,
}: {
  name: "cart" | "user" | "search" | "bolt" | "truck" | "shield";
  className?: string;
}) {
  if (name === "search") {
    return (
      <svg
        viewBox="0 0 24 24"
        aria-hidden="true"
        className={className}
        fill="none"
      >
        <path
          d="M10.5 18a7.5 7.5 0 1 1 0-15 7.5 7.5 0 0 1 0 15Z"
          stroke="currentColor"
          strokeWidth="2"
        />
        <path
          d="M16.5 16.5 21 21"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  if (name === "cart") {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true" className={className}>
        <path
          fill="currentColor"
          d="M7.2 18.9a1.6 1.6 0 1 0 0 3.2 1.6 1.6 0 0 0 0-3.2Zm10 0a1.6 1.6 0 1 0 0 3.2 1.6 1.6 0 0 0 0-3.2ZM6.4 6H21a1 1 0 0 1 1 .9l.7 6.1a2 2 0 0 1-2 2.3H8.1a2 2 0 0 1-2-1.6L4.1 3.9H2a1 1 0 1 1 0-2h2.9a1 1 0 0 1 1 .8L6.4 6Z"
        />
      </svg>
    );
  }

  if (name === "user") {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true" className={className}>
        <path
          fill="currentColor"
          d="M12 12a4.5 4.5 0 1 0-4.5-4.5A4.5 4.5 0 0 0 12 12Zm0 2c-4.4 0-8 2.2-8 5v1a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-1c0-2.8-3.6-5-8-5Z"
        />
      </svg>
    );
  }

  if (name === "bolt") {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true" className={className}>
        <path
          fill="currentColor"
          d="M13 2 3 14h7l-1 8 12-14h-7l-1-6Z"
        />
      </svg>
    );
  }

  if (name === "truck") {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true" className={className}>
        <path
          fill="currentColor"
          d="M3 6a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v2h2.6a2 2 0 0 1 1.6.8l1.6 2.1A2 2 0 0 1 23 14v2a2 2 0 0 1-2 2h-1.1a2.9 2.9 0 0 1-5.8 0H11a2.9 2.9 0 0 1-5.8 0H5a2 2 0 0 1-2-2V6Zm17.5 6.5-1.2-1.5H17v3h3.5a.5.5 0 0 0 .4-.8Z"
        />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className}>
      <path
        fill="currentColor"
        d="M12 2a8 8 0 0 0-8 8v2a10 10 0 0 0 20 0v-2a8 8 0 0 0-8-8Zm0 2a6 6 0 0 1 6 6v2a8 8 0 0 1-16 0v-2a6 6 0 0 1 6-6Zm0 6a1 1 0 0 1 1 1v3a1 1 0 1 1-2 0v-3a1 1 0 0 1 1-1Z"
      />
    </svg>
  );
}

function ProductCard({ product }: { product: Product }) {
  const off = percentOff(product.price, product.originalPrice);

  return (
    <a
      href="#"
      className="group rounded-lg bg-white shadow-sm ring-1 ring-black/5 transition hover:-translate-y-0.5 hover:shadow-md"
    >
      <div className="relative aspect-[4/3] overflow-hidden rounded-t-lg bg-neutral-50">
        <div className="absolute left-2 top-2 z-10 flex gap-2">
          {product.badge ? (
            <span
              className="inline-flex items-center rounded-full px-2 py-1 text-[11px] font-semibold text-white"
              style={{ backgroundColor: BRAND.orange }}
            >
              {product.badge}
            </span>
          ) : null}
          {off ? (
            <span className="inline-flex items-center rounded-full bg-black/70 px-2 py-1 text-[11px] font-semibold text-white">
              -{off}%
            </span>
          ) : null}
        </div>

        <Image
          src={product.imageSrc}
          alt=""
          fill
          className="object-contain p-8 opacity-80 transition group-hover:opacity-100"
          sizes="(max-width: 768px) 50vw, (max-width: 1200px) 33vw, 20vw"
        />
      </div>
      <div className="p-3">
        <p className="min-h-10 text-sm font-medium leading-5 text-neutral-900">
          {product.title}
        </p>
        <div className="mt-2 flex items-baseline gap-2">
          <p
            className="text-base font-bold"
            style={{ color: BRAND.orange }}
          >
            {formatPrice(product.price)}
          </p>
          {product.originalPrice ? (
            <p className="text-xs text-neutral-400 line-through">
              {formatPrice(product.originalPrice)}
            </p>
          ) : null}
        </div>
        <p className="mt-1 text-xs text-neutral-500">★ 4.6 · 1.2k sold</p>
      </div>
    </a>
  );
}

export default function HomePage() {
  return (
    <div className="min-h-screen bg-neutral-100 text-neutral-900">
      <header className="sticky top-0 z-40">
        <div className="border-b border-black/5 bg-neutral-900 text-neutral-100">
          <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-2 text-xs">
            <p className="hidden sm:block">
              Save more on Daraz App · Sell on Daraz · Customer Care
            </p>
            <div className="flex items-center gap-3">
              <Link href="#" className="hover:underline">
                Help
              </Link>
              <Link href="#" className="hover:underline">
                Track Order
              </Link>
              <Link href="/login" className="hover:underline">
                Login
              </Link>
              <Link href="/signup" className="hover:underline">
                Sign Up
              </Link>
            </div>
          </div>
        </div>

        <div className="bg-white shadow-sm">
          <div className="mx-auto grid max-w-6xl grid-cols-12 items-center gap-3 px-4 py-3">
            <Link
              href="/"
              className="col-span-4 flex items-center gap-2 sm:col-span-3"
              aria-label="Daraz Home"
            >
              <span
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-white"
                style={{
                  background: `linear-gradient(135deg, ${BRAND.orange} 0%, ${BRAND.orangeDark} 100%)`,
                }}
              >
                <Icon name="bolt" className="h-5 w-5" />
              </span>
              <span
                className="text-xl font-extrabold tracking-tight"
                style={{ color: BRAND.orange }}
              >
                daraz
              </span>
            </Link>

            <form className="col-span-8 sm:col-span-6" action="#">
              <label className="sr-only" htmlFor="q">
                Search in Daraz
              </label>
              <div className="relative">
                <input
                  id="q"
                  name="q"
                  placeholder="Search in Daraz"
                  className="w-full rounded-lg border border-black/10 bg-neutral-50 px-4 py-2.5 pr-12 text-sm outline-none ring-orange-500/30 focus:ring-4"
                />
                <button
                  type="submit"
                  className="absolute right-1.5 top-1/2 -translate-y-1/2 rounded-md px-3 py-2 text-white shadow-sm"
                  style={{ backgroundColor: BRAND.orange }}
                  aria-label="Search"
                >
                  <Icon name="search" className="h-5 w-5" />
                </button>
              </div>
            </form>

            <div className="col-span-12 flex items-center justify-between sm:col-span-3 sm:justify-end sm:gap-3">
              <a
                href="#"
                className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-neutral-800 hover:bg-neutral-100"
              >
                <Icon name="user" className="h-5 w-5" />
                <span className="hidden sm:block">Account</span>
              </a>
              <a
                href="#"
                className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-neutral-800 hover:bg-neutral-100"
              >
                <Icon name="cart" className="h-5 w-5" />
                <span className="hidden sm:block">Cart</span>
              </a>
            </div>
          </div>

          <nav className="border-t border-black/5 bg-white">
            <div className="mx-auto flex max-w-6xl items-center gap-6 overflow-x-auto px-4 py-2 text-sm">
              <a href="#" className="font-semibold hover:underline">
                Groceries
              </a>
              <a href="#" className="font-semibold hover:underline">
                Fashion
              </a>
              <a href="#" className="font-semibold hover:underline">
                Electronics
              </a>
              <a href="#" className="font-semibold hover:underline">
                Home & Living
              </a>
              <a href="#" className="font-semibold hover:underline">
                Vouchers
              </a>
              <a href="#" className="font-semibold hover:underline">
                Brands
              </a>
              <a href="#" className="font-semibold hover:underline">
                Free Delivery
              </a>
            </div>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 pb-12 pt-5">
        <section className="grid grid-cols-12 gap-4">
          <aside className="col-span-3 hidden rounded-xl bg-white p-3 shadow-sm ring-1 ring-black/5 lg:block">
            <p className="px-2 pb-2 text-xs font-semibold text-neutral-500">
              Categories
            </p>
            <ul className="space-y-1">
              {categories.map((c) => (
                <li key={c}>
                  <a
                    href="#"
                    className="block rounded-lg px-2 py-2 text-sm text-neutral-800 hover:bg-neutral-100"
                  >
                    {c}
                  </a>
                </li>
              ))}
            </ul>
          </aside>

          <div className="col-span-12 space-y-4 lg:col-span-9">
            <div className="grid grid-cols-12 gap-4">
              <div className="col-span-12 overflow-hidden rounded-xl bg-white shadow-sm ring-1 ring-black/5 md:col-span-8">
                <div
                  className="relative h-52 md:h-64"
                  style={{
                    background: `linear-gradient(135deg, ${BRAND.orange} 0%, #ffb184 45%, #ffffff 100%)`,
                  }}
                >
                  <div className="absolute inset-0 p-6">
                    <p className="text-xs font-semibold text-neutral-700">
                      Big Deals, Every Day
                    </p>
                    <h2 className="mt-2 max-w-md text-2xl font-extrabold tracking-tight text-neutral-900 md:text-3xl">
                      Shop smarter with Daraz‑style savings
                    </h2>
                    <p className="mt-2 max-w-md text-sm text-neutral-700">
                      Flash Sale · Free delivery · Trusted sellers
                    </p>
                    <div className="mt-5 flex flex-wrap gap-2">
                      <a
                        href="#flash-sale"
                        className="rounded-lg px-4 py-2 text-sm font-semibold text-white shadow-sm"
                        style={{ backgroundColor: BRAND.orangeDark }}
                      >
                        Shop Flash Sale
                      </a>
                      <a
                        href="#"
                        className="rounded-lg bg-white/80 px-4 py-2 text-sm font-semibold text-neutral-900 ring-1 ring-black/10 backdrop-blur hover:bg-white"
                      >
                        Browse Categories
                      </a>
                    </div>
                  </div>

                  <div className="absolute -bottom-8 -right-10 hidden h-40 w-40 rounded-full bg-white/70 md:block" />
                  <div className="absolute -bottom-10 right-8 hidden h-44 w-44 rounded-full bg-white/50 md:block" />
                </div>
                <div className="grid grid-cols-3 gap-2 p-3">
                  <a
                    href="#"
                    className="rounded-lg bg-neutral-50 p-3 text-sm font-semibold ring-1 ring-black/5 hover:bg-neutral-100"
                  >
                    <div className="flex items-center gap-2">
                      <Icon name="truck" className="h-5 w-5 text-neutral-700" />
                      <span>Free Delivery</span>
                    </div>
                    <p className="mt-1 text-xs text-neutral-500">
                      On selected items
                    </p>
                  </a>
                  <a
                    href="#"
                    className="rounded-lg bg-neutral-50 p-3 text-sm font-semibold ring-1 ring-black/5 hover:bg-neutral-100"
                  >
                    <div className="flex items-center gap-2">
                      <Icon
                        name="shield"
                        className="h-5 w-5 text-neutral-700"
                      />
                      <span>Authentic</span>
                    </div>
                    <p className="mt-1 text-xs text-neutral-500">
                      Verified sellers
                    </p>
                  </a>
                  <a
                    href="#"
                    className="rounded-lg bg-neutral-50 p-3 text-sm font-semibold ring-1 ring-black/5 hover:bg-neutral-100"
                  >
                    <div className="flex items-center gap-2">
                      <Icon name="bolt" className="h-5 w-5 text-neutral-700" />
                      <span>Fast Deals</span>
                    </div>
                    <p className="mt-1 text-xs text-neutral-500">
                      Limited time offers
                    </p>
                  </a>
                </div>
              </div>

              <div className="col-span-12 space-y-4 md:col-span-4">
                <div className="rounded-xl bg-white p-4 shadow-sm ring-1 ring-black/5">
                  <p className="text-xs font-semibold text-neutral-500">
                    Welcome
                  </p>
                  <p className="mt-1 text-lg font-extrabold text-neutral-900">
                    Your Daraz‑style home
                  </p>
                  <p className="mt-2 text-sm text-neutral-600">
                    Sign in for personalized deals and faster checkout.
                  </p>
                  <div className="mt-4 grid grid-cols-2 gap-2">
                    <Link
                      href="/login"
                      className="rounded-lg px-3 py-2 text-center text-sm font-semibold text-white"
                      style={{ backgroundColor: BRAND.orange }}
                    >
                      Login
                    </Link>
                    <Link
                      href="/signup"
                      className="rounded-lg bg-neutral-100 px-3 py-2 text-center text-sm font-semibold text-neutral-900 hover:bg-neutral-200"
                    >
                      Sign Up
                    </Link>
                  </div>
                </div>

                <div className="rounded-xl bg-white p-4 shadow-sm ring-1 ring-black/5">
                  <p className="text-xs font-semibold text-neutral-500">
                    Vouchers
                  </p>
                  <p className="mt-1 text-sm font-semibold text-neutral-900">
                    Extra 10% off with voucher
                  </p>
                  <p className="mt-2 text-xs text-neutral-600">
                    Use code: <span className="font-mono">DARAZ10</span>
                  </p>
                  <a
                    href="#"
                    className="mt-4 inline-flex w-full items-center justify-center rounded-lg bg-neutral-900 px-3 py-2 text-sm font-semibold text-white hover:bg-neutral-800"
                  >
                    Collect Voucher
                  </a>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section
          id="flash-sale"
          className="mt-8 rounded-xl bg-white p-4 shadow-sm ring-1 ring-black/5"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs font-semibold text-neutral-500">Today</p>
              <h3 className="text-xl font-extrabold tracking-tight">
                Flash Sale
              </h3>
            </div>
            <div className="flex items-center gap-3">
              <p className="text-xs text-neutral-500">
                Ending in{" "}
                <span className="font-semibold text-neutral-900">
                  05 : 12 : 33
                </span>
              </p>
              <a
                href="#"
                className="rounded-lg px-3 py-2 text-sm font-semibold text-white"
                style={{ backgroundColor: BRAND.orange }}
              >
                See More
              </a>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {flashSale.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>

        <section className="mt-8 rounded-xl bg-white p-4 shadow-sm ring-1 ring-black/5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs font-semibold text-neutral-500">
                Recommended
              </p>
              <h3 className="text-xl font-extrabold tracking-tight">
                Just For You
              </h3>
            </div>
            <a
              href="#"
              className="rounded-lg bg-neutral-900 px-3 py-2 text-sm font-semibold text-white hover:bg-neutral-800"
            >
              View All
            </a>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {justForYou.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>

        <section className="mt-8 rounded-xl bg-white p-4 shadow-sm ring-1 ring-black/5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs font-semibold text-neutral-500">
                Explore
              </p>
              <h3 className="text-xl font-extrabold tracking-tight">
                Popular Categories
              </h3>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {[
              { title: "Phones", icon: "/globe.svg" },
              { title: "Fashion", icon: "/window.svg" },
              { title: "Beauty", icon: "/file.svg" },
              { title: "Home", icon: "/window.svg" },
              { title: "Groceries", icon: "/file.svg" },
              { title: "Appliances", icon: "/globe.svg" },
            ].map((c) => (
              <a
                key={c.title}
                href="#"
                className="rounded-xl bg-neutral-50 p-4 text-center ring-1 ring-black/5 hover:bg-neutral-100"
              >
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-white shadow-sm ring-1 ring-black/5">
                  <Image
                    src={c.icon}
                    alt=""
                    width={26}
                    height={26}
                    className="opacity-80"
                  />
                </div>
                <p className="mt-3 text-sm font-semibold text-neutral-900">
                  {c.title}
                </p>
                <p className="mt-1 text-xs text-neutral-500">Shop now</p>
              </a>
            ))}
          </div>
        </section>
      </main>

      <footer className="border-t border-black/5 bg-white">
        <div className="mx-auto grid max-w-6xl grid-cols-2 gap-8 px-4 py-10 sm:grid-cols-4">
          <div>
            <p className="text-sm font-extrabold" style={{ color: BRAND.orange }}>
              daraz
            </p>
            <p className="mt-2 text-sm text-neutral-600">
              A basic Daraz‑style homepage UI.
            </p>
          </div>
          <div>
            <p className="text-sm font-semibold text-neutral-900">Customer</p>
            <ul className="mt-3 space-y-2 text-sm text-neutral-600">
              <li>
                <a href="#" className="hover:underline">
                  Help Center
                </a>
              </li>
              <li>
                <a href="#" className="hover:underline">
                  How to Buy
                </a>
              </li>
              <li>
                <a href="#" className="hover:underline">
                  Returns & Refunds
                </a>
              </li>
            </ul>
          </div>
          <div>
            <p className="text-sm font-semibold text-neutral-900">About</p>
            <ul className="mt-3 space-y-2 text-sm text-neutral-600">
              <li>
                <a href="#" className="hover:underline">
                  About Us
                </a>
              </li>
              <li>
                <a href="#" className="hover:underline">
                  Careers
                </a>
              </li>
              <li>
                <a href="#" className="hover:underline">
                  Terms & Conditions
                </a>
              </li>
            </ul>
          </div>
          <div>
            <p className="text-sm font-semibold text-neutral-900">Contact</p>
            <ul className="mt-3 space-y-2 text-sm text-neutral-600">
              <li>Email: support@example.com</li>
              <li>Hotline: +880 1XXX-XXXXXX</li>
              <li>Hours: 9:00–18:00</li>
            </ul>
          </div>
        </div>
        <div className="border-t border-black/5 py-4">
          <p className="mx-auto max-w-6xl px-4 text-xs text-neutral-500">
            © {new Date().getFullYear()} Daraz UI (demo). Built with Next.js +
            Tailwind.
          </p>
        </div>
      </footer>
    </div>
  );
}