// Product data: the Fake Store API (https://fakestoreapi.com/docs) plus the
// products the admin added (lib/customProducts.js).
// "use cache" keeps the results on the server, so the API is not
// called on every page visit. Every export here must be async.
"use cache";

import { cacheTag } from "next/cache";
import { API_BASE_URL } from "@/config/site";
import { getCustomProducts } from "@/lib/customProducts";

// Adding or deleting a product calls revalidateTag(PRODUCTS_TAG) to refresh these caches
const PRODUCTS_TAG = "products";

export async function getProducts() {
  cacheTag(PRODUCTS_TAG);
  const res = await fetch(`${API_BASE_URL}/products`);
  if (!res.ok) throw new Error(`Failed to load products (${res.status})`);
  const [apiProducts, customProducts] = await Promise.all([res.json(), getCustomProducts()]);
  return [...apiProducts, ...customProducts];
}

// Returns null when the product does not exist.
export async function getProduct(id) {
  cacheTag(PRODUCTS_TAG);
  const custom = (await getCustomProducts()).find((product) => String(product.id) === String(id));
  if (custom) return custom;

  const res = await fetch(`${API_BASE_URL}/products/${id}`);
  if (!res.ok) throw new Error(`Failed to load product ${id} (${res.status})`);

  // The API answers unknown ids with 200 and an empty body.
  const text = await res.text();
  return text ? JSON.parse(text) : null;
}

export async function getCategories() {
  const res = await fetch(`${API_BASE_URL}/products/categories`);
  if (!res.ok) throw new Error(`Failed to load categories (${res.status})`);
  return res.json();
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
