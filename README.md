This is a [Next.js](https://nextjs.org) project with a Daraz-style homepage UI + Firebase scaffolding (Auth + Firestore + Storage).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the homepage in `app/(public)/page.tsx`. The page auto-updates as you edit the file.

## Firebase setup (required for auth/dashboard)

1) Copy `.env.local.example` to `.env.local` and fill in values from Firebase Console.
2) Create a service account in Firebase/GCP and paste the JSON into `FIREBASE_SERVICE_ACCOUNT_KEY` (as a single-line JSON string).
3) Start dev server: `npm run dev`

Routes included:
- `/` (public)
- `/login`, `/signup`, `/logout` (auth)
- `/dashboard` (protected)

Optional: seed Firestore demo docs (categories/products):

```bash
npm run seed:firestore
```

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
