# ShopEase: Beginner's Guide to This Next.js Project

This guide explains the whole project from the beginning. It assumes you know basic React and nothing about Next.js.

**ShopEase** is an online store. Product and user data come from a free practice API (https://fakestoreapi.com). Orders and reviews are saved by the project's own small backend.

**Features**

| Area | What you can do |
|---|---|
| Products | Search, filter by category and price, sort, pagination (8 per page) |
| Product page | Zoomable image, Add to Cart, wishlist heart, reviews, related products |
| Cart | Add/remove, change quantities, totals, clear |
| Wishlist | Save products, move to cart, clear |
| Checkout | Shipping form (pre-filled from your account), coupon codes, place order |
| Orders | List of your orders, order details, cancel an order |
| Reviews | Write/edit/delete your review, star summary, sort, "Helpful" votes |
| Account | Login/logout with a secure cookie, profile page, protected pages |
| Extras | Recently viewed products, toast notifications, sitemap, social preview images, keyboard accessibility |

---

## Contents

1. [What is Next.js, compared to React?](#1-what-is-nextjs-compared-to-react)
2. [How to run the project](#2-how-to-run-the-project)
3. [Folder structure](#3-folder-structure)
4. [Configuration files](#4-configuration-files)
5. [Routing: folders become URLs](#5-routing-folders-become-urls)
6. [Server Components vs. Client Components](#6-server-components-vs-client-components)
7. [Suspense and loading skeletons](#7-suspense-and-loading-skeletons)
8. [How the backend works](#8-how-the-backend-works) ⭐
9. [Every API call in the project](#9-every-api-call-in-the-project) ⭐
10. [How to replace the Fake Store API](#10-how-to-replace-the-fake-store-api) ⭐
11. [The pages, file by file](#11-the-pages-file-by-file)
12. [The components, file by file](#12-the-components-file-by-file)
13. [Shared code: config and lib](#13-shared-code-config-and-lib)
14. [Browser state with Zustand (cart, wishlist, recently viewed, toasts)](#14-browser-state-with-zustand)
15. [Login and protected pages](#15-login-and-protected-pages)
16. [Checkout and coupons](#16-checkout-and-coupons)
17. [Orders](#17-orders)
18. [Reviews](#18-reviews)
19. [Search, filters, sorting and pagination](#19-search-filters-sorting-and-pagination)
20. [Error handling](#20-error-handling)
21. [SEO: metadata, sitemap, robots, social images](#21-seo-metadata-sitemap-robots-social-images)
22. [Lazy loading and accessibility](#22-lazy-loading-and-accessibility)
23. [SSR vs. ISR (and SSG): how pages are rendered](#23-ssr-vs-isr-and-ssg-how-pages-are-rendered)
24. [Styling with Tailwind CSS](#24-styling-with-tailwind-css)
25. [The whole flow, start to finish](#25-the-whole-flow-start-to-finish)
26. [Glossary](#26-glossary)
27. [Practice exercises](#27-practice-exercises)

---

## 1. What is Next.js, compared to React?

In React you write **components** (functions that return JSX), and React shows them in the browser.

Plain React leaves out several things a real website needs:

- **Pages and URLs.** In React you'd install `react-router`.
- **Getting data.** In React you use `useEffect` + `fetch`, and the user sees "Loading..." first.
- **A server.** Plain React runs only in the browser. It can't keep secrets, set secure cookies, check logins, or save data to a file or database.
- **SEO and speed.** A plain React app sends an almost empty HTML page.

**Next.js = React + a server + a framework that handles these for you.**

| Idea | Meaning |
|---|---|
| **File-based routing** | The folder structure *is* your URL structure. |
| **Server Components** | Components that run **on the server** and send finished HTML. |
| **Client Components** | Normal React components (`useState`, `onClick`) that run in the browser. Marked with `"use client"`. |
| **Server Actions** | Server functions you call from a form. Marked with `"use server"`. |
| **Route Handlers** | Your own REST API endpoints (`/api/...`), in files named `route.js`. |
| **Proxy** | Code that runs **before** a page loads, e.g. to redirect logged-out users. |
| **Built-in tools** | `<Link>`, `<Image>`, fonts, metadata, caching, sitemap, social images. |

So **one Next.js project is both the frontend and the backend.**

---

## 2. How to run the project

```bash
cd d:\Next.js\ecommerce-app
npm install      # first time, and after new libraries are added
npm run dev      # then open http://localhost:3000
```

| Command | What it does |
|---|---|
| `npm run dev` | Development mode, with live reload |
| `npm run build` | Builds the optimized production version |
| `npm start` | Runs the production version (run `build` first) |
| `npm run lint` | Checks your code for common mistakes |

> ⚠️ Stop `npm run dev` before running `npm run build`. Both use the `.next` folder, and running them together on Windows breaks the dev server.

**Test login account:** username `mor_2314`, password `83r5^_` (more at https://fakestoreapi.com/users)

**Test coupon codes:** `SAVE10`, `WELCOME15` (orders over $50), `FLAT20` (orders over $100)

---

## 3. Folder structure

```
ecommerce-app/
├── package.json, next.config.mjs, jsconfig.json, eslint.config.mjs
├── PROJECT_GUIDE.md        ← this guide
├── data/db.json            ← OUR DATABASE: saved orders and reviews (created automatically, git-ignored)
├── .next/                  ← GENERATED, never edit
├── node_modules/           ← installed libraries, never edit
└── src/
    ├── proxy.js                         runs BEFORE pages: login guard
    │
    ├── app/                             PAGES + BACKEND
    │   ├── layout.js                    wrapper for every page
    │   ├── page.js                      "/"            home
    │   ├── products/page.js             "/products"    list, search, filters
    │   ├── products/[id]/page.js        "/products/5"  one product
    │   ├── products/[id]/opengraph-image.js   social preview picture
    │   ├── cart/page.js                 "/cart"        🔒
    │   ├── wishlist/page.js             "/wishlist"    🔒
    │   ├── checkout/page.js             "/checkout"    🔒
    │   ├── orders/page.js               "/orders"      🔒
    │   ├── orders/[id]/page.js          "/orders/1001" 🔒
    │   ├── profile/page.js              "/profile"     🔒
    │   ├── login/page.js                "/login"
    │   ├── error.js, not-found.js       error and 404 pages
    │   ├── sitemap.js, robots.js        "/sitemap.xml", "/robots.txt"
    │   │
    │   ├── actions/                     SERVER ACTIONS (backend called by forms)
    │   │   ├── auth.js                  loginAction, logoutAction
    │   │   └── checkout.js              placeOrderAction
    │   │
    │   └── api/                         ROUTE HANDLERS (our REST API)
    │       ├── coupons/[code]/route.js               GET
    │       ├── orders/route.js                       GET
    │       ├── orders/[id]/route.js                  GET, PATCH
    │       ├── products/[id]/reviews/route.js        GET, PUT, DELETE
    │       └── products/[id]/reviews/helpful/route.js POST
    │
    ├── components/                      React components (see Section 12)
    ├── config/site.js                   constants: names, URLs, nav, protected routes
    ├── hooks/                           Zustand stores saved in the browser
    │   ├── useCart.js, useWishlist.js, useRecentlyViewed.js
    └── lib/                             helper code (no UI)
        ├── products.js, users.js, auth.js   ← talk to the FAKE STORE API
        ├── db.js                            ← reads/writes data/db.json
        ├── orders.js, reviews.js            ← order/review logic on top of db.js
        ├── session.js                       ← login cookie
        ├── coupons.js, discount.js          ← coupon codes and discount math
        ├── api.js                           ← helpers for Route Handlers
        ├── productFilters.js, reviewRules.js
        ├── format.js, dates.js, toast.js
```

🔒 = login required.

---

## 4. Configuration files

### `package.json`

- `next`, `react`, `react-dom`: the framework and React
- `zustand`: small library for shared browser state (cart, wishlist, ...)
- `tailwindcss`, `@tailwindcss/turbopack`: styling
- `eslint`, `eslint-config-next`: code checker

### `jsconfig.json`

`"@/*": ["./src/*"]` means `@/lib/products` = `src/lib/products`.

### `next.config.mjs`

```js
images: { remotePatterns: [{ protocol: "https", hostname: "fakestoreapi.com" }] },
cacheComponents: true,
partialPrefetching: true,
turbopack: { rules: { "*.css": { loaders: ["@tailwindcss/turbopack"], as: "*.css" } } },
```

- **`images.remotePatterns`**: `<Image>` only loads pictures from listed websites. Product images come from `fakestoreapi.com`.
- **`cacheComponents: true`**: the newer caching model. Data is cached only where you write `"use cache"`, and anything that reads the request (cookies, URL) must be inside `<Suspense>`.
- **`partialPrefetching: true`**: `<Link>` prefetches the static part of the next page.
- **`turbopack`**: runs CSS through Tailwind.

### `.gitignore`

Contains `/data`, so your local orders and reviews are not committed to git.

### Environment variable

`NEXT_PUBLIC_SITE_URL` (optional): your real website address, used in the sitemap and social previews. Defaults to `http://localhost:3000`.

---

## 5. Routing: folders become URLs

Inside `src/app`, **each folder is part of the URL**:

| File | URL |
|---|---|
| `page.js` | a page |
| `route.js` | an API endpoint (returns JSON, not a page) |
| `layout.js` | wrapper for pages in its folder |
| `error.js` / `not-found.js` | error / 404 page |
| `sitemap.js` / `robots.js` | `/sitemap.xml` / `/robots.txt` |
| `opengraph-image.js` | the picture shown when a link is shared |

- **`[id]`** is a **dynamic route**: `/products/7` gives `params.id = "7"`.
- **`?key=value`** is a query string; pages receive it as **`searchParams`**.
- A folder with no `page.js` or `route.js` (like `app/actions/`) is not a URL.

**Add a page:** create `src/app/about/page.js` with `export default function About() { return <h1>About</h1>; }`.

---

## 6. Server Components vs. Client Components

**Every component is a Server Component by default.**

| | Server Component | Client Component |
|---|---|---|
| How | Do nothing | `"use client";` on the first line |
| Runs | On the server only | In the browser (also pre-rendered on the server) |
| `async` / `await` data | ✅ | ❌ |
| Read cookies, files, secrets | ✅ | ❌ |
| `useState`, `useEffect`, hooks | ❌ | ✅ |
| `onClick`, `onChange` | ❌ | ✅ |
| `localStorage`, `window` | ❌ | ✅ |
| JavaScript sent to browser | None | Yes |

**Rule:** needs interaction or browser features → `"use client"`. Otherwise, leave it as a Server Component.

| Server Components | Client Components |
|---|---|
| All `page.js`, `layout.js`, `AuthControls`, `Footer`, `ProductCard`, `OrdersView`, `OrderStatusBadge`, `Pagination` | `Header`, `ProductFilters`, `AddToCartButton`, `WishlistButton`, `WishlistView`, `CartView`, `CheckoutForm`, `LoginForm`, `ProductReviews`, `CancelOrderButton`, `ProductImage`, `ImageZoomModal`, `RecentlyViewed`, `TrackRecentlyViewed`, `StoreHydrator`, `Toaster`, `error.js` |

**Mixing them:** a Server Component can render Client Components inside it. `ProductCard` (server) contains `AddToCartButton` and `WishlistButton` (client). These small interactive parts are often called "islands".

**Passing server content into a client component:** a client component can't import a server one, but it can receive it as a prop. `layout.js` renders `<AuthControls />` on the server and passes it to the client `Header` as `authControls`.

---

## 7. Suspense and loading skeletons

```jsx
<Suspense fallback={<ProductGridSkeleton />}>
  <ProductResults searchParams={searchParams} />
</Suspense>
```

1. Next.js sends the page **immediately**, with grey skeleton boxes.
2. When `ProductResults` finishes on the server, its HTML **streams** in and replaces them.

With `cacheComponents: true`, `<Suspense>` is **required** around anything that reads the request: `await searchParams`, `await params`, `cookies()` (via `getSession`/`requireSession`), and `usePathname()` in some pages. That's why almost every page in this project has a small async component like `ProtectedCart` or `ProductDetails` inside a `<Suspense>`.

---

## 8. How the backend works

### "Backend" in this project = the server part of Next.js

There is **no separate backend project** (no Express, no separate Node server). The backend is the code that runs on the Next.js server:

```
                    ┌──────────────── NEXT.JS SERVER (backend) ─────────────────┐
                    │                                                            │
 Browser ──────────►│  proxy.js            login guard (runs first)              │
 (React,            │  Server Components   pages that load data directly         │
  Zustand,          │  Server Actions      app/actions/*  (login, place order)   │
  localStorage)     │  Route Handlers      app/api/*      (REST API, JSON)       │
                    │        │                                                   │
                    │        ▼                                                   │
                    │  lib/  (the real logic)                                    │
                    │   ├── products.js, users.js, auth.js ──────────────────────┼──► Fake Store API
                    │   ├── orders.js, reviews.js ──► db.js ──► data/db.json     │    (external)
                    │   ├── session.js ──► httpOnly cookie                       │
                    │   └── coupons.js (codes stay on the server)                │
                    └────────────────────────────────────────────────────────────┘
```

### Where each kind of data lives

| Data | Stored where | Why |
|---|---|---|
| Products, categories | **Fake Store API** (read only) | The API provides them |
| User accounts, login | **Fake Store API** | The API provides test users |
| Login session | **httpOnly cookie** in the browser | The server can read it on every request |
| Orders | **`data/db.json`** (our server) | Fake Store doesn't really save orders |
| Reviews + helpful votes | **`data/db.json`** (our server) | Fake Store has no reviews |
| Coupon codes | **`lib/coupons.js`** (server code) | Kept secret from the browser |
| Cart, wishlist, recently viewed | **`localStorage`** (browser, Zustand) | Personal and fast; no server needed |

### The three ways the browser talks to our backend

**1) Server Components (reading data while building a page)**

The page itself runs on the server, so it calls `lib/` functions directly, with no HTTP request:

```jsx
// app/orders/page.js
async function ProtectedOrders() {
  const session = await requireSession("/orders");        // read cookie
  const orders = await getOrdersByUser(session.userId);   // read data/db.json
  return <OrdersView orders={orders} />;
}
```

Used for: product list, product page, reviews (first load), orders, order details, profile, checkout pre-fill.

**2) Server Actions (forms that change data)**

A `"use server"` function passed to `<form action={...}>`. Next.js sends the form data to the server for you.

| Action | File | Used by |
|---|---|---|
| `loginAction` | `app/actions/auth.js` | `LoginForm` |
| `logoutAction` | `app/actions/auth.js` | `AuthControls`, profile page |
| `placeOrderAction` | `app/actions/checkout.js` | `CheckoutForm` |

**3) Route Handlers (our REST API)**

Files named `route.js` under `app/api`. Each exported function name is an HTTP method:

```js
// app/api/orders/[id]/route.js
export async function GET(request, { params }) { ... return Response.json({ order }); }
export async function PATCH(request, { params }) { ... }
```

Client components call them with `fetch("/api/...")`. Used for actions that happen **without leaving the page**: checking a coupon, saving a review, voting, cancelling an order.

| Use… | When |
|---|---|
| Server Component | Showing data on a page |
| Server Action | Submitting a form |
| Route Handler | A button in a client component that needs the server, or an API others might call (mobile app, Postman) |

### The JSON-file database (`lib/db.js`)

```js
const DB_FILE = path.join(process.cwd(), "data", "db.json");   // { reviews: [], orders: [] }

export async function readCollection(name) { ... }   // read "orders" or "reviews"
export function updateDb(change) { ... }             // change the data and save
```

- **Reading:** opens `data/db.json`. If the file doesn't exist yet, it returns empty lists.
- **Writing (`updateDb`)**:
  1. Writes run **one at a time** (a queue), so two requests at the same moment can't overwrite each other.
  2. It writes to `db.json.tmp` first, then **renames** it to `db.json`. A reader never sees a half-written file.
- `lib/orders.js` and `lib/reviews.js` use only `readCollection` and `updateDb`. **To switch to a real database (PostgreSQL, MongoDB...), you only rewrite `db.js`** (or those two files), and nothing else changes.

> ⚠️ A JSON file is fine for learning and for one server. On serverless hosting (like Vercel) the file system is not permanent, so use a real database there.

### Security rules the backend follows

| Rule | Where |
|---|---|
| Every API/action checks the login cookie itself (never trusts the page) | all `route.js`, `checkout.js` |
| The username/user ID comes from the cookie, never from the request body | reviews, orders |
| Prices come from the server, not from the browser's cart | `placeOrderAction` |
| Coupons are re-checked when the order is placed | `placeOrderAction` |
| Someone else's order returns 404 (not "forbidden"), so IDs aren't revealed | `orders/[id]` |
| Review input is validated on the server too | `reviewRules.js` + `reviews/route.js` |
| Server-only files start with `import "server-only"` | `lib/db.js`, `session.js`, `auth.js`, ... |
| Login redirect only goes to pages on this site | `safeRedirect` in `actions/auth.js` |
| Passwords are removed from user data | `lib/users.js` |

---

## 9. Every API call in the project

### A) External: the Fake Store API

**`API_BASE_URL = "https://fakestoreapi.com"`** is defined once in `config/site.js`. Only **3 files** call it, with **5 different requests**:

| # | Request | Function | File |
|---|---|---|---|
| 1 | `GET /products` | `getProducts()` | `lib/products.js` |
| 2 | `GET /products/:id` | `getProduct(id)` | `lib/products.js` |
| 3 | `GET /products/categories` | `getCategories()` | `lib/products.js` |
| 4 | `GET /users/:id` | `getUser(id)` | `lib/users.js` |
| 5 | `POST /auth/login` | `login(username, password)` | `lib/auth.js` |

Requests 1–4 are cached with `"use cache"`, so the API isn't hit on every visit. Login (5) is never cached.

**Who uses those functions (11 places):**

| Function | Used in | Purpose |
|---|---|---|
| `getProducts()` | `products/[id]/page.js` | `generateStaticParams` (build all product pages) |
| | `actions/checkout.js` | real prices when placing an order |
| | `sitemap.js` | list every product URL |
| | `lib/products.js` | inside `searchProducts()` |
| `getProduct(id)` | `products/[id]/page.js` | product details + tab title |
| | `products/[id]/opengraph-image.js` | social preview picture |
| | `lib/api.js` (`findProductId`) | check the product exists in the reviews API |
| `getCategories()` | `products/page.js` | category buttons |
| `searchProducts()` | `products/page.js` | filtered/sorted list |
| | `lib/products.js` (`getRelatedProducts`) | "You may also like" |
| `getUser(id)` | `profile/page.js` | profile details |
| | `checkout/page.js` | pre-fill the shipping form |
| `login()` | `actions/auth.js` | log in |

Fake Store **images** (`https://fakestoreapi.com/img/...`) are also shown everywhere through `<Image>`, which is why `next.config.mjs` allows that hostname.

### B) Internal: our own API (`/api/...`)

**5 route files, 8 endpoints:**

| Method + URL | Login? | What it does | Called from |
|---|---|---|---|
| `GET /api/coupons/:code` | ✅ | Check a coupon, return its details | `CheckoutForm.js` (Apply button) |
| `GET /api/orders` | ✅ | My orders, newest first | — (available for other clients) |
| `GET /api/orders/:id` | ✅ | One of my orders | — (available for other clients) |
| `PATCH /api/orders/:id` | ✅ | Cancel an order (`{ "status": "cancelled" }`) | `CancelOrderButton.js` |
| `GET /api/products/:id/reviews` | ❌ | Reviews for a product | — (the page reads them directly) |
| `PUT /api/products/:id/reviews` | ✅ | Create or update my review | `ProductReviews.js` |
| `DELETE /api/products/:id/reviews` | ✅ | Delete my review | `ProductReviews.js` |
| `POST /api/products/:id/reviews/helpful` | ✅ | Toggle my "helpful" vote (`{ "author": "..." }`) | `ProductReviews.js` |

The 3 GET endpoints marked "—" aren't used by the website, because its pages read the same data directly on the server. They exist so the data can also be read by other clients (a mobile app, Postman, tests).

**Status codes used:** `200` OK, `201` created, `204` deleted (no body), `400` bad request, `401` not logged in, `404` not found, `409` conflict (order already cancelled), `422` validation errors.

### C) Server Actions (not URLs, but also backend calls)

3 actions: `loginAction`, `logoutAction`, `placeOrderAction`. See Section 8.

### Summary

| Kind | Count |
|---|---|
| Fake Store endpoints used | 5 (in 3 files) |
| Places that use Fake Store data | 11 |
| Our own API endpoints | 8 (in 5 `route.js` files) |
| Our API endpoints called from the browser | 5 (in 3 components) |
| Server Actions | 3 |

---

## 10. How to replace the Fake Store API

The project was built so the Fake Store API is touched in **only a few files**. Everything else uses functions like `getProducts()` and doesn't know where the data comes from.

### Case 1: Another API with the same data shape

Change **one line** in `config/site.js`:

```js
export const API_BASE_URL = "https://api.my-shop.com";
```

…and allow its image host in `next.config.mjs`:

```js
images: { remotePatterns: [{ protocol: "https", hostname: "cdn.my-shop.com" }] },
```

### Case 2: An API with different URLs or field names (most common)

Only edit the **3 files that call the API**. Make each function return the **same shape** the app expects, so no page or component changes.

**The shapes the app expects:**

```js
// Product (used everywhere)
{ id: 1, title: "...", price: 9.99, description: "...", category: "electronics",
  image: "https://...", rating: { rate: 4.1, count: 120 } }

// Categories
["electronics", "jewelery", ...]

// User (profile + checkout pre-fill)
{ id, username, email, phone,
  name: { firstname, lastname },
  address: { number, street, city, zipcode } }
```

**Example: your API returns `{ data: [{ _id, name, cost, thumbnail, ... }] }`**

```js
// lib/products.js
"use cache";
import { API_BASE_URL } from "@/config/site";

// Convert your API's product into the shape the app expects
function toProduct(p) {
  return {
    id: p._id,
    title: p.name,
    price: p.cost,
    description: p.details ?? "",
    category: p.category,
    image: p.thumbnail,
    rating: { rate: p.avgRating ?? 0, count: p.reviewCount ?? 0 },
  };
}

export async function getProducts() {
  const res = await fetch(`${API_BASE_URL}/v1/items`);
  if (!res.ok) throw new Error(`Failed to load products (${res.status})`);
  const json = await res.json();
  return json.data.map(toProduct);
}
// ...same idea for getProduct, getCategories
```

This "convert to my shape" function is called an **adapter**.

> ⚠️ Product IDs: `checkout.js` and `lib/api.js` expect whole-number IDs (`Number.isInteger`, `/^\d+$/`). If your API uses text IDs (like MongoDB `"65a1f..."`), update `parseItems` in `actions/checkout.js` and `parseId` / `findProductId` in `lib/api.js`.

**If your API has its own search/sort/filter,** you can rewrite `searchProducts()` to call it instead of filtering in JavaScript. Keep the same arguments (`{ category, query, minPrice, maxPrice, sort }`).

### Case 3: Your own login system

Login touches **two** files:

1. **`lib/auth.js`**: call your login endpoint and return a token.
2. **`lib/session.js`** → `readToken()`: it currently reads Fake Store's JWT payload `{ sub, user }`. Change it to read your token and return `{ userId, username }`.

> 🔐 **Important:** right now the token is only *decoded*, not *verified*, because Fake Store doesn't share its secret key. With your own backend you **must verify** the token's signature, for example with the `jose` library (`jwtVerify(token, secret)`), or by asking your API "who is this token?". Otherwise anyone could create a fake cookie.

Then update `lib/users.js` (`getUser`) to load the user from your API.

### Case 4: Your own database for orders and reviews

Replace `lib/db.js` (or `lib/orders.js` and `lib/reviews.js`) with real database code. Keep the function names (`getOrdersByUser`, `getOrder`, `createOrder`, `cancelOrder`, `getReviews`, `saveReview`, `deleteReview`, `toggleHelpful`) and their return values, and every page and API route keeps working.

### Checklist

| Step | File |
|---|---|
| ☐ API base URL | `config/site.js` → `API_BASE_URL` |
| ☐ Image host | `next.config.mjs` → `images.remotePatterns` |
| ☐ Product functions (adapter) | `lib/products.js` |
| ☐ User function | `lib/users.js` |
| ☐ Login | `lib/auth.js` |
| ☐ Read + **verify** the token | `lib/session.js` → `readToken` |
| ☐ ID format (if not numbers) | `lib/api.js`, `actions/checkout.js` |
| ☐ Orders/reviews database (optional) | `lib/db.js` |
| ☐ Test account text on the login page | `components/LoginForm.js` |

Pages, components, Route Handlers and Server Actions don't need changes.

---

## 11. The pages, file by file

### `layout.js`: shell of every page

```jsx
<body>
  <a href="#main" className="sr-only focus:not-sr-only ...">Skip to main content</a>
  <Header authControls={<Suspense ...><AuthControls /></Suspense>} />
  <main id="main" tabIndex={-1}>{children}</main>
  <Footer />
  <StoreHydrator />   {/* loads cart, wishlist, recently viewed from localStorage */}
  <Toaster />         {/* shows pop-up messages */}
</body>
```

- `metadata` sets the default title (`"%s | ShopEase"`), description, and `metadataBase` (needed for absolute URLs in social previews).
- The "Skip to main content" link is invisible until a keyboard user presses Tab.

### `page.js`: home (`/`)

Hero section with "Shop Now", then `<RecentlyViewed />` (products you opened recently; hidden if none).

### `products/page.js`: product list (`/products`)

```jsx
async function ProductResults({ searchParams }) {
  const categories = await getCategories();
  const filters = parseFilters(await searchParams, { categories, sortValues });
  const products = await searchProducts(filters);
  // pagination: 8 per page
  const pageProducts = products.slice(start, start + PRODUCTS_PER_PAGE);
  return <> <ProductFilters .../> {grid of <ProductCard>} <Pagination .../> </>;
}
```

The component is `async` and uses `await`. That works because it's a Server Component. See Section 19.

### `products/[id]/page.js`: one product

- `generateStaticParams()` builds every product page at build time.
- `generateMetadata()` sets title, description and Open Graph info.
- `ProductDetails` shows `ProductImage` (zoom), price, `AddToCartButton`, `WishlistButton`, and `TrackRecentlyViewed`.
- Two extra `<Suspense>` sections load **independently**, so the product appears without waiting for them:
  - `ReviewsSection`: reads the cookie (who's logged in) and the reviews from `db.json`.
  - `RelatedProducts`: 4 other products from the same category.

### `products/[id]/opengraph-image.js`

Generates a **1200×630 PNG** with the product image, title and price, shown when someone shares the link on WhatsApp, Twitter, etc. It uses `ImageResponse` from `next/og`, which turns JSX into an image.

### `cart/page.js`, `wishlist/page.js` 🔒

```jsx
async function ProtectedCart() {
  await requireSession("/cart");   // not logged in → /login?redirect=/cart
  return <CartView />;
}
```

### `checkout/page.js` 🔒

Loads your account with `getUser(session.userId)` and passes it as `defaults` to `CheckoutForm`, so name, email, phone and address are pre-filled.

### `orders/page.js` and `orders/[id]/page.js` 🔒

Read orders directly from `lib/orders.js` on the server. Details show items, payment summary (subtotal, discount, total), shipping address, and a **Cancel order** button if the status is "placed".

### `profile/page.js` 🔒

Shows your name, username, email, phone and address from Fake Store, plus "My Orders" and "Log out".

### `login/page.js`

Reads `?redirect=` and passes it to `LoginForm`, so you return to the page you wanted after logging in.

### `error.js`, `not-found.js`, `sitemap.js`, `robots.js`

See Sections 20 and 21.

---

## 12. The components, file by file

| Component | Type | What it does |
|---|---|---|
| `Header` | Client | Logo, nav links with **cart and wishlist count badges**, highlights the current page (`aria-current`), mobile menu that closes when you click a link |
| `AuthControls` | Server | "Login" button, or "Hi, name" + Logout form |
| `Footer` | Server | Year + links (year cached with `"use cache"`) |
| `ProductCard` | Server | Image, category, title, price, rating, plus `WishlistButton` and `AddToCartButton` |
| `ProductFilters` | Client | Search box, sort dropdown, price range, category buttons |
| `Pagination` | Server | Prev / 1 2 3 / Next links |
| `ProductImage` | Client | Product picture; click to open the zoom (lazy-loaded) |
| `ImageZoomModal` | Client | Full-screen viewer, click to zoom 2×, move mouse to pan, Esc to close |
| `AddToCartButton` | Client | Adds to cart, shows "Added ✓" briefly and a toast |
| `WishlistButton` | Client | Heart icon that toggles the wishlist |
| `WishlistView` | Client | Wishlist grid: Move to cart, Remove, Clear |
| `CartView` | Client | Cart items, quantity −/+, totals, "Proceed to Checkout", Clear |
| `CheckoutForm` | Client | Shipping form, coupon field, order summary, confirmation screen |
| `OrdersView` | Server | List of orders with status, date, total, thumbnails |
| `OrderStatusBadge` | Server | Coloured "Placed" / "Cancelled" label |
| `CancelOrderButton` | Client | Calls `PATCH /api/orders/:id`, then `router.refresh()` |
| `ProductReviews` | Client | Rating summary, review form, sorted list, Helpful votes |
| `LoginForm` | Client | Login form using `useActionState` |
| `RecentlyViewed` | Client | "Recently viewed" grid on the home page |
| `TrackRecentlyViewed` | Client | Renders nothing; records the product you opened |
| `StoreHydrator` | Client | Renders nothing; loads saved stores from `localStorage` |
| `Toaster` | Client | Shows toast messages at the bottom of the screen |

**`router.refresh()`** (in `CancelOrderButton`) asks the server to re-render the current page with fresh data, without a full reload. The status badge changes to "Cancelled".

---

## 13. Shared code: config and lib

### `config/site.js`

```js
SITE_NAME, SITE_DESCRIPTION, SITE_URL      // names and site address
API_BASE_URL = "https://fakestoreapi.com"  // the external API
NAV_LINKS                                  // Home, Products, Wishlist, Cart, Orders
PRODUCTS_PER_PAGE = 8
SORT_OPTIONS                               // Featured, price, rating, name
SESSION_COOKIE = "session"
PROTECTED_ROUTES = ["/cart", "/checkout", "/wishlist", "/profile", "/orders"]
```

### `lib/` files

| File | Server-only? | Purpose |
|---|---|---|
| `products.js` | (cached) | Fake Store products: get, categories, search/sort/filter, related |
| `users.js` | (cached) | Fake Store user by ID (password removed) |
| `auth.js` | ✅ | Fake Store login |
| `session.js` | ✅ | Login cookie: `getSession`, `requireSession`, `createSession`, `deleteSession` |
| `db.js` | ✅ | JSON-file database |
| `orders.js` | ✅ | Get, create, cancel orders |
| `reviews.js` | ✅ | Get, save, delete reviews; toggle helpful votes |
| `coupons.js` | ✅ | The secret coupon list, `findCoupon(code)` |
| `api.js` | ✅ | Route Handler helpers: `errorResponse`, `readJson`, `parseId`, `findProductId` |
| `discount.js` | shared | `calculateDiscount(coupon, subtotal)`, used by browser preview **and** server |
| `reviewRules.js` | shared | `validateReview()`, used by the form **and** the API |
| `productFilters.js` | shared | Convert URL ↔ filters: `parseFilters`, `buildProductsUrl` |
| `format.js` | shared | `formatPrice(9.9)` → `"$9.90"` |
| `dates.js` | shared | `formatDateTime(iso)` → `"Dec 18, 2026, 10:57 AM"` |
| `toast.js` | client | `toast("Saved")` + its Zustand store |

**"Shared" files** run in both places. The same rule (e.g. "comment must be 10–500 characters") gives **instant feedback in the browser** and is **enforced on the server**. Never rely on browser checks alone; anyone can bypass them.

**`import "server-only"`** at the top of a file makes the build fail if a Client Component imports it, so database code, cookies and coupon codes can never leak into browser JavaScript.

**`"use cache"` in `products.js` and `users.js`** caches every function's result per set of arguments. Because of this, every export in those files must be `async`.

---

## 14. Browser state with Zustand

**Zustand** is a tiny library for shared state. You create a **store** once; any client component reads it with a hook. No Provider is needed.

| Store | File | Saved in localStorage? | Holds |
|---|---|---|---|
| Cart | `hooks/useCart.js` | ✅ `cart-store` | `[{ id, title, price, image, quantity }]` |
| Wishlist | `hooks/useWishlist.js` | ✅ `wishlist-store` | `[{ id, title, price, image, category }]` |
| Recently viewed | `hooks/useRecentlyViewed.js` | ✅ `recently-viewed-store` | Last 8 products opened |
| Toasts | `lib/toast.js` | ❌ | Messages that disappear after 3 s |

### How a store looks

```js
export const useCartStore = create(
  persist(                                   // save to localStorage
    (set) => ({
      items: [],
      addToCart: (product) => set((state) => { /* +1 or add new */ }),
      updateQuantity: (id, quantity) => set(...),  // below 1 removes it
      removeFromCart: (id) => set(...),
      clearCart: () => set({ items: [] }),
    }),
    {
      name: "cart-store",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ items: state.items }),   // save only data
      skipHydration: true,                               // see below
    }
  )
);

export function useCart() {                  // friendly hook for components
  const items = useCartStore((state) => state.items);
  const totalItems = items.reduce(...);      // calculated, never stored
  const totalPrice = items.reduce(...);
  return { items, totalItems, totalPrice, addToCart, ... };
}
```

- `set` creates **new** arrays (`map`, `filter`, `[...items, x]`); never change the old one.
- `useIsInWishlist(id)` subscribes to one true/false value, so only that heart button re-renders.

### Why `skipHydration` + `StoreHydrator`?

To avoid a **hydration mismatch**:

1. The server has no `localStorage`, so it renders an **empty** cart (no badge).
2. If the browser read `localStorage` immediately, its first render would show **3 items**, which doesn't match the server HTML → React error.

**Fix:** `skipHydration: true` keeps all stores empty at first in both places. `StoreHydrator` (in `layout.js`) loads them **after** the page appears:

```js
useEffect(() => {
  Object.values(STORES).forEach((store) => store.persist.rehydrate());
  function handleStorage(event) { STORES[event.key]?.persist.rehydrate(); }  // other tabs
  window.addEventListener("storage", handleStorage);
  return () => window.removeEventListener("storage", handleStorage);
}, []);
```

**To add a new saved store:** create it with `skipHydration: true` and add it to `STORES` in `StoreHydrator.js`.

### Toasts (`lib/toast.js` + `Toaster.js`)

```js
toast("Added to cart");             // green/dark
toast("Removed", "info");           // white
toast("Something failed", "error"); // red
```

`toast()` is a plain function (not a hook), so it can be called from any event handler. It adds a message to the store, keeps at most 3, and removes each after 3 seconds. `Toaster` displays them with `aria-live` so screen readers announce them.

---

## 15. Login and protected pages

```
LoginForm ─submit─► loginAction (server)
                      ├─ lib/auth.js login() ─► Fake Store POST /auth/login ─► token
                      ├─ lib/session.js createSession(token) ─► httpOnly cookie
                      └─ redirect to ?redirect= page (or /products)

Later requests send the cookie automatically:
  proxy.js         quick "is there a cookie?" check before protected pages
  requireSession   real check inside each protected page
  getSession       "who is this?" in AuthControls, reviews, APIs
```

### `actions/auth.js`

```js
"use server";
export async function loginAction(prevState, formData) {
  // validate → login() → createSession() → redirect(safeRedirect(...))
}
export async function logoutAction() { await deleteSession(); redirect("/"); }
```

- The returned object (`{ error, username }`) becomes the form's state.
- `redirect()` is **outside** `try/catch`, because it works by throwing.
- `safeRedirect` blocks **open redirects** (`/login?redirect=https://evil.com`).

### `LoginForm.js`

```jsx
const [state, formAction, isPending] = useActionState(loginAction, {});
<form action={formAction}> ... {state.error} ... {isPending ? "Logging in..." : "Login"} </form>
```

### `lib/session.js`

- `createSession(token)`: sets the cookie: `httpOnly` (JavaScript can't read it), `secure` in production, `sameSite: "lax"`, 1 week.
- `getSession()`: reads the cookie and decodes the JWT payload `{ sub, user }` into `{ userId, username }`.
- `requireSession(returnTo)`: no session → redirect to `/login?redirect=...`.

**Why a cookie instead of localStorage?** The browser sends cookies with every request, so **the server knows who you are**. That's what lets Server Components, Server Actions and Route Handlers check the login.

### `proxy.js`

Runs **before** pages in `matcher` (`/cart`, `/checkout`, `/wishlist`, `/profile`, `/orders`, `/login`):

- Protected page + no cookie → redirect to `/login?redirect=...`
- `/login` + already logged in → redirect to `/products`

**Why check twice?** `proxy.js` is a fast first check (does a cookie exist?). `requireSession` in each page is the real check. The Next.js docs recommend both.

> To protect a new page: add it to `PROTECTED_ROUTES` in `config/site.js` **and** to `matcher` in `proxy.js` (the matcher can't import values), then call `requireSession()` in the page.

---

## 16. Checkout and coupons

### The flow

```
CheckoutForm (browser)
  ├─ "Apply" coupon ─► GET /api/coupons/SAVE10 ─► { coupon } ─► preview discount
  └─ "Place order"  ─► placeOrderAction (server)
                         1. check login
                         2. validate fields (name, email, phone, street, city, zip)
                         3. read cart from hidden input: only { id, quantity }
                         4. load REAL prices with getProducts()
                         5. re-check coupon + recalculate discount
                         6. createOrder() ─► data/db.json
                         7. return { order } ─► clear cart, toast, show "Thank you!"
```

### Why the server ignores browser prices

The cart lives in `localStorage`, which the user can edit. Someone could change a price to $0.01. So the form sends **only IDs and quantities**:

```jsx
<input type="hidden" name="items" value={JSON.stringify(items.map(({ id, quantity }) => ({ id, quantity })))} />
```

…and the server looks up title, image and price itself. It also checks that each quantity is a whole number from 1 to 99.

### Coupons

- The list lives in `lib/coupons.js` (server-only), so it isn't visible in the page's JavaScript.
- `GET /api/coupons/:code` requires login, so codes can't be guessed anonymously.
- `calculateDiscount()` (in `lib/discount.js`) is shared:
  - The browser uses it for the **preview**, recalculated on every render (if you remove items, a coupon with a minimum may stop applying).
  - The server uses it again for the **real** charge.
- The discount is rounded to cents and never more than the subtotal.

### Validation errors

`placeOrderAction` returns `{ values, errors }` or `{ formError }`. The form shows errors next to each field (`aria-invalid`, `aria-describedby`) and keeps what you typed.

---

## 17. Orders

Stored in `data/db.json`:

```json
{
  "id": 1001, "userId": 1, "status": "placed",
  "items": [{ "id": 15, "title": "...", "image": "...", "price": 56.99, "quantity": 1 }],
  "subtotal": 56.99, "discount": 0, "couponCode": null, "total": 56.99, "itemCount": 1,
  "shipping": { "fullName": "...", "email": "...", ... },
  "createdAt": "2026-12-18T10:57:00.000Z"
}
```

| Function (`lib/orders.js`) | Does |
|---|---|
| `getOrdersByUser(userId)` | My orders, newest first |
| `getOrder(userId, orderId)` | One order, only if it's mine (else `null` → 404) |
| `createOrder({...})` | New ID = last ID + 1 (starting at 1001), saves |
| `cancelOrder(userId, orderId)` | Only "placed" orders → "cancelled" (+ `cancelledAt`); else 409 |

Old orders saved before `status`/`discount` existed get defaults (`withDefaults`), so they still display correctly.

---

## 18. Reviews

Stored in `data/db.json`: `{ productId, username, rating, comment, createdAt, updatedAt, helpfulBy: [usernames] }`. **One review per user per product.**

### First load (server)

`ReviewsSection` in the product page calls `getReviews(productId, username)` directly and passes them to `ProductReviews` as `initialReviews`.

### Changes (browser → our API)

```js
async function reviewsRequest(productId, method, body, path = "") {
  const res = await fetch(`/api/products/${productId}/reviews${path}`, { method, ... });
  ...
}
```

| Action | Request | Then |
|---|---|---|
| Submit / update | `PUT .../reviews` `{ rating, comment }` | replace my review in state, toast |
| Delete | `DELETE .../reviews` | remove from state |
| Helpful | `POST .../reviews/helpful` `{ author }` | replace that review in state |

The component keeps reviews in `useState` and updates them with the server's answer, with no page reload.

### Privacy and rules

- The API returns `helpfulCount` and `votedHelpful` (whether *you* voted), never the list of voters' names (`toPublic()`).
- You can't vote for your own review.
- `validateReview()` runs in the form (instant) **and** in the API (real check, returns 422 with field errors).

### Display

- `RatingSummary`: average, stars, and a bar for each star level (5★ … 1★) with percentages.
- Sort: Most helpful, Newest, Oldest, Highest, Lowest (sorted in the browser with `toSorted`).

---

## 19. Search, filters, sorting and pagination

**The URL is the state:** `/products?category=electronics&q=ssd&sort=price-asc&min=10&max=200&page=2`

You can bookmark or share it, and the Back button works.

### `lib/productFilters.js` (shared)

- **`parseFilters(searchParams, ...)`**: reads the URL safely. Unknown categories or sorts are ignored, bad prices become `null`, a bad page becomes 1.
- **`buildProductsUrl(filters, changes)`**: builds the next URL. **Any filter change resets to page 1**, except changing the page itself.

### `lib/products.js` → `searchProducts()`

Fake Store has no search, sort or price filter, so the server filters the full (cached) list:
- category: exact match
- query: text in title, description or category (case-insensitive)
- price: between min and max
- sort: price low/high, rating, name A–Z

Each combination of filters is cached separately.

### `ProductFilters.js` (client)

| Control | How it updates the URL |
|---|---|
| Search box | **Debounced**: waits 300 ms after you stop typing, then `router.replace(...)` |
| Sort dropdown | `router.replace(...)` immediately |
| Price Min/Max | On "Apply" (form submit); "Clear price" removes them |
| Category buttons | Plain `<Link>`s to the new URL |

- `router.replace` doesn't add a history entry for each letter typed.
- `useTransition` gives `isPending` to show "Loading...".
- The price form has a `key` built from the URL values, so it resets when the URL changes.

### Pagination

`products/page.js` slices 8 products per page. `?page=99` shows the last page. `Pagination` renders Prev / numbers / Next links, with the current page marked `aria-current="page"`.

---

## 20. Error handling

| Situation | Result | Where |
|---|---|---|
| Unknown URL / product / order | 404 page | `not-found.js` via `notFound()` |
| Fake Store API down | "Something went wrong" + Try again | `error.js` |
| Wrong password | Red message under the form | `LoginForm` |
| Invalid checkout fields | Message under each field | `CheckoutForm` |
| Prices/coupon changed | Message above the button | `placeOrderAction` → `formError` |
| API request fails (review, vote, cancel, coupon) | Red toast or message | `toast(..., "error")` |
| Bad URL filters | Ignored | `parseFilters` |
| No search results | "No products match" + "Clear all filters" | `products/page.js` |

`error.js` must be a Client Component; `retry()` reloads the page segment.

---

## 21. SEO: metadata, sitemap, robots, social images

| File | Output | Purpose |
|---|---|---|
| `layout.js` `metadata` | `<title>`, `<meta>` tags | Default title template, description, `metadataBase`, Open Graph site name |
| `products/[id]/page.js` `generateMetadata` | Per-product title + description | Better search results |
| `products/[id]/opengraph-image.js` | PNG 1200×630 | Picture when a product link is shared |
| `sitemap.js` | `/sitemap.xml` | Lists home, products, and every product page |
| `robots.js` | `/robots.txt` | Lets search engines in, but blocks private pages and `/login` |

Set `NEXT_PUBLIC_SITE_URL` in production so these use your real domain.

---

## 22. Lazy loading and accessibility

### Lazy loading

```js
// ProductImage.js
const ImageZoomModal = dynamic(() => import("@/components/ImageZoomModal"));
```

`next/dynamic` downloads the zoom viewer's code **only when you first open it**, so the product page loads less JavaScript. `<Image>` also lazy-loads pictures below the screen.

### Accessibility (a11y)

| Feature | Where |
|---|---|
| "Skip to main content" link for keyboard users | `layout.js` |
| `aria-current="page"` on the active nav link, category, page number | `Header`, `ProductFilters`, `Pagination` |
| `aria-pressed` on toggle buttons | `WishlistButton`, Helpful button |
| `aria-invalid` + `aria-describedby` on fields with errors | `CheckoutForm`, review form |
| `aria-live` for changing content | toasts, product count, quantity |
| `role="alert"` for errors | forms, error toasts |
| `role="dialog"`, Esc closes, focus on Close | `ImageZoomModal` |
| `sr-only` labels (hidden visually, read aloud) | search, price, stars, badge counts |
| Decorative images use `alt=""` | thumbnails next to a title |

---

## 23. SSR vs. ISR (and SSG): how pages are rendered

### The idea (bakery 🍞)

| Method | When is HTML built? | Bakery |
|---|---|---|
| **SSG** (Static Site Generation) | Once, at `npm run build` | Bake everything in the morning |
| **SSR** (Server-Side Rendering) | On every visit | Bake a fresh loaf for each customer |
| **ISR** (Incremental Static Regeneration) | Once, then rebuilt in the background every X minutes | Bake in the morning, new batch every 15 min |

| | SSG | SSR | ISR |
|---|---|---|---|
| Speed | ⚡ Fastest | 🐢 Slower | ⚡ Fast |
| Freshness | Old until rebuild | Always fresh | Fresh within X minutes |
| Per-user data (cookie, URL)? | ❌ | ✅ | ❌ |

### ISR step by step (15-minute refresh)

1. Built with price **$10**. 2. Visitors get the saved page instantly. 3. Price changes to **$12**. 4. First visit after 15 min still gets $10 instantly while Next.js rebuilds in the background. 5. Later visitors get **$12**.

### How this project decides (`cacheComponents`)

- **`"use cache"`** → saved and reused → **ISR** (default profile refreshes after ~15 minutes).
- Reads **cookies / searchParams / params** → **SSR**, inside `<Suspense>`.
- Nothing dynamic → **SSG**.
- One page can mix all three: the static shell is sent instantly and dynamic parts stream in (**Partial Prerendering**).

### In THIS project

| Part | Method | Why |
|---|---|---|
| Page shells, headings, nav | **SSG** | No request data |
| Home hero | **SSG** | Static (Recently viewed fills in the browser) |
| `AuthControls` on every page | **SSR** | Reads the cookie |
| `/products` results | **SSR + ISR data** | Reads `searchParams`; `searchProducts`/`getCategories` are cached |
| `/products/[id]` details | **ISR** ⭐ | `generateStaticParams` + cached `getProduct` |
| ↳ Related products | **ISR** | Cached `searchProducts` |
| ↳ Reviews section | **SSR** | Reads the cookie + `db.json` (not cached, so new reviews show immediately) |
| `/cart`, `/wishlist` | **SSR** check + browser data | `requireSession`; items from `localStorage` |
| `/checkout`, `/profile` | **SSR + ISR data** | Cookie per request; `getUser` cached |
| `/orders`, `/orders/[id]` | **SSR** ⭐ | Cookie + `db.json`, always fresh |
| `/login` | **SSR** | Reads `?redirect=` |
| `/sitemap.xml`, social images | **ISR** | Use cached product data |
| `/api/*` Route Handlers | **Per request** | Read cookies |

### Change the cache time

```js
import { cacheLife } from "next/cache";
export async function getProducts() {
  "use cache";
  cacheLife("hours");   // "seconds" | "minutes" | "hours" | "days" | "weeks" | "max"
  ...
}
```

### Force a part to be SSR

```jsx
import { connection } from "next/server";
async function LiveStock() {
  await connection();   // render on every request
  ...
}
// use it inside <Suspense>
```

### Old style (in tutorials; don't use here)

```js
export const revalidate = 60;            // ISR
export const dynamic = "force-dynamic";  // SSR
fetch(url, { cache: "no-store" });       // SSR fetch
```

With `cacheComponents: true`, use `"use cache"` + `cacheLife` and `cookies()`/`searchParams`/`connection()` inside `<Suspense>` instead.

---

## 24. Styling with Tailwind CSS

| Class | Meaning |
|---|---|
| `p-4` / `px-4` / `py-2`, `mt-6` | padding / margin |
| `text-3xl`, `font-bold`, `text-gray-600` | text size, weight, colour |
| `bg-indigo-600`, `rounded-lg`, `border` | background, corners, border |
| `flex`, `grid`, `gap-6`, `grid-cols-4` | layout |
| `mx-auto max-w-7xl` | centre content, limit width |
| `hover:...`, `focus:...`, `disabled:...` | styles for states |
| `aria-[current=page]:text-indigo-600` | style when `aria-current="page"` |
| `aria-invalid:border-red-500` | red border on invalid fields |
| `sr-only` / `focus:not-sr-only` | hidden visually / shown when focused |
| `animate-pulse` | skeleton fading |
| `line-clamp-2`, `capitalize` | 2-line limit, capitalise |
| `group` + `group-hover:opacity-100` | show a child when hovering the parent |

**Responsive:** `sm:` ≥640px, `md:` ≥768px, `lg:` ≥1024px. Example: `grid-cols-1 sm:grid-cols-2 lg:grid-cols-4`.

---

## 25. The whole flow, start to finish

1. Open `/`. The static shell arrives instantly; `AuthControls` streams in "Login"; `StoreHydrator` loads your saved cart/wishlist.
2. **Products:** type "jacket", choose "Price: Low to High". The URL updates; the server filters cached data and sends the results.
3. **Product page** (pre-built): click the image to zoom (zoom code downloads now). Click ♥ and **Add to Cart**. Toasts appear, badges update, and the product is saved in "Recently viewed".
4. **Cart** → `proxy.js` sees no cookie → `/login?redirect=/cart`.
5. **Login:** `loginAction` → Fake Store → cookie → back to `/cart`.
6. **Checkout:** form pre-filled from Fake Store `GET /users/1`. Apply `SAVE10` → `GET /api/coupons/SAVE10` → 10% preview.
7. **Place order:** `placeOrderAction` re-checks everything with real prices and saves order #1002 in `data/db.json`. The cart is cleared and "Thank you!" appears.
8. **Orders** → order details → **Cancel order** → `PATCH /api/orders/1002` → `router.refresh()` → status "Cancelled".
9. **Review:** on the product page write 5★ → `PUT /api/products/15/reviews` → saved in `db.json` → shown immediately.
10. **Logout** → cookie deleted → `/`. Cart and wishlist stay in `localStorage`.

---

## 26. Glossary

| Word | Meaning |
|---|---|
| **Backend** | Code that runs on the server (here: Server Components, Actions, Route Handlers, `lib/`) |
| **Frontend** | Code that runs in the browser (Client Components) |
| **API / endpoint** | A URL that returns data (JSON) instead of a page |
| **REST** | API style using HTTP methods: GET read, POST create, PUT replace, PATCH update, DELETE remove |
| **Route Handler** | A `route.js` file exporting `GET`, `POST`, ... |
| **Server Action** | A `"use server"` function called from a form |
| **Status code** | Number in a response: 200 OK, 201 created, 204 no content, 400 bad, 401 not logged in, 404 not found, 409 conflict, 422 invalid data |
| **Adapter** | A function that converts another API's data into the shape your app uses |
| **JSON-file database** | Data saved in a `.json` file (`data/db.json`) |
| **Proxy** | `src/proxy.js`, runs before matching requests (formerly "middleware") |
| **Session / cookie / httpOnly** | Who's logged in / data sent with every request / cookie hidden from page JavaScript |
| **JWT** | A token with data inside, `xxx.yyy.zzz`; should be verified with a secret |
| **Server Component / Client Component** | Runs on server / runs in browser (`"use client"`) |
| **Suspense / streaming** | Show a fallback while a part loads / send the page in pieces |
| **Hydration (mismatch)** | React attaching to server HTML (error when first renders differ) |
| **SSG / SSR / ISR / PPR** | Build once / every visit / build once + refresh / static + dynamic mixed |
| **`"use cache"` / `cacheLife`** | Cache a function's result / set how long |
| **Zustand / store** | Small state library / the shared state object |
| **Debounce** | Wait until the user stops typing |
| **Lazy loading** | Download code or images only when needed |
| **Toast** | A small message that pops up and disappears |
| **a11y** | Accessibility: usable with keyboard and screen readers |
| **Open redirect** | A bug letting a link send users to another site |

---

## 27. Practice exercises

1. **Constant:** change `SITE_NAME` or `PRODUCTS_PER_PAGE` in `config/site.js`.
2. **Page:** add `src/app/about/page.js` and add it to `NAV_LINKS`.
3. **Coupon:** add `FREESHIP5: { type: "fixed", value: 5, minSubtotal: 0, description: "$5 off" }` in `lib/coupons.js` and test it.
4. **API with Postman/browser:** log in, then open `http://localhost:3000/api/orders` in the same browser. You'll see your orders as JSON.
5. **New endpoint:** create `src/app/api/products/[id]/reviews/count/route.js` with a `GET` that returns `{ count }`.
6. **Order status:** add a `"delivered"` status in `lib/orders.js` and a colour for it in `OrderStatusBadge`.
7. **Protect a page:** add one to `PROTECTED_ROUTES`, `matcher` in `proxy.js`, and call `requireSession()`.
8. **Cache time:** use `cacheLife("hours")` in `getProducts()`.
9. **Adapter practice:** try pointing `lib/products.js` at another free API (e.g. `https://dummyjson.com/products`) and write a `toProduct()` adapter (remember `images.remotePatterns`).
10. **Real database:** replace `lib/db.js` with SQLite or MongoDB while keeping `readCollection` / `updateDb` working.
