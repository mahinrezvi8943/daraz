# Firestore starter schema (demo)

This repo is scaffolded with Firebase Auth + Firestore and a minimal, common e‑commerce structure:

- `users/{uid}`
  - `displayName` (string)
  - `email` (string)
  - `createdAt` (timestamp)
  - `role` (string, e.g. `"customer"` / `"admin"`)
  - `cart/{itemId}`
    - `productId` (string)
    - `qty` (number)

- `categories/{categoryId}`
  - `title` (string)
  - `sort` (number)

- `products/{productId}`
  - `title` (string)
  - `price` (number)
  - `originalPrice` (number, optional)
  - `imageUrl` (string, optional)
  - `categoryId` (string)
  - `active` (boolean)

- `orders/{orderId}`
  - `userId` (string, uid)
  - `status` (string, e.g. `"placed"`)
  - `total` (number)
  - `createdAt` (timestamp)
  - `items` (array of objects: `{ productId, title, price, qty }`)

For production you’ll likely add:
- payment intents / transactions
- inventory tracking
- shipping addresses
- admin moderation + audit logs

