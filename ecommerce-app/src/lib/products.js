// Product data: the Fake Store API (https://fakestoreapi.com/docs) plus the
// products the admin added (lib/customProducts.js).
// If the API can't be reached (some hosts, e.g. Vercel, get errors from it), a
// saved copy of the same data (src/seed/catalog.json) is used, so the store
// keeps working. "use cache" keeps the results on the server, so the API is not
// called on every page visit. Every export here must be async.
"use cache";

import { cacheTag } from "next/cache";
import { API_BASE_URL } from "@/config/site";
import { getCustomProducts } from "@/lib/customProducts";
import catalog from "@/seed/catalog.json";

// Adding or deleting a product calls revalidateTag(PRODUCTS_TAG) to refresh these caches
const PRODUCTS_TAG = "products";
const API_TIMEOUT_MS = 5000;

// Returns the API's JSON (null for an empty body), or undefined if the call failed
async function fetchFromApi(path) {
  try {
    const res = await fetch(`${API_BASE_URL}${path}`, { signal: AbortSignal.timeout(API_TIMEOUT_MS) });
    if (!res.ok) throw new Error(`status ${res.status}`);
    const text = await res.text();
    return text ? JSON.parse(text) : null; // the API answers unknown ids with an empty body
  } catch (error) {
    console.warn(`Fake Store API ${path} failed (${error.message}); using the saved copy.`);
    return undefined;
  }
}

export async function getProducts() {
  cacheTag(PRODUCTS_TAG);
  const [apiProducts, customProducts] = await Promise.all([fetchFromApi("/products"), getCustomProducts()]);
  return [...(apiProducts ?? catalog.products), ...customProducts];
}

// Returns null when the product does not exist.
export async function getProduct(id) {
  cacheTag(PRODUCTS_TAG);
  const custom = (await getCustomProducts()).find((product) => String(product.id) === String(id));
  if (custom) return custom;

  const product = await fetchFromApi(`/products/${id}`);
  if (product !== undefined) return product;
  return catalog.products.find((p) => String(p.id) === String(id)) ?? null;
}

export async function getCategories() {
  return (await fetchFromApi("/products/categories")) ?? catalog.categories;
}

const SORTERS = {
  "price-asc": (a, b) => a.price - b.price,
  "price-desc": (a, b) => b.price - a.price,
  rating: (a, b) => b.rating.rate - a.rating.rate,
  name: (a, b) => a.title.localeCompare(b.title),
};

// Filters and sorts the full product list. The API has no search, sort or
// price endpoints, so this runs on the server; each combination is cached.
//   category: exact category name    query: text to search for
//   minPrice / maxPrice: numbers or null    sort: a key of SORTERS
export async function searchProducts({
  category = "",
  query = "",
  minPrice = null,
  maxPrice = null,
  sort = "",
}) {
  cacheTag(PRODUCTS_TAG);
  const products = await getProducts();
  const term = query.trim().toLowerCase();

  const results = products.filter((product) => {
    const matchesCategory = !category || product.category === category;
    const matchesQuery =
      !term ||
      [product.title, product.description, product.category].some((text) =>
        text.toLowerCase().includes(term)
      );
    const matchesPrice =
      (minPrice === null || product.price >= minPrice) &&
      (maxPrice === null || product.price <= maxPrice);
    return matchesCategory && matchesQuery && matchesPrice;
  });

  const sorter = SORTERS[sort];
  return sorter ? results.toSorted(sorter) : results;
}

// Other products from the same category
export async function getRelatedProducts(product, limit = 4) {
  const sameCategory = await searchProducts({ category: product.category });
  return sameCategory.filter((item) => item.id !== product.id).slice(0, limit);
}
