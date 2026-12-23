import "server-only";
import { readCollection, updateDb } from "@/lib/db";

// Products added by the admin. Fake Store can't save new products, so they live
// in db.json and lib/products.js lists them next to the Fake Store ones.
// product: { id, title, price, description, category, image, rating, createdAt } (same shape as Fake Store)

// Well above Fake Store's ids (1-20), so the two never clash
const FIRST_ID = 1000;

export async function getCustomProducts() {
  return readCollection("products");
}

// values must already be validated (see lib/productRules.js)
export function addCustomProduct(values) {
  return updateDb((db) => {
    const product = {
      id: (db.products.at(-1)?.id ?? FIRST_ID - 1) + 1,
      ...values,
      rating: { rate: 0, count: 0 }, // new products have no Fake Store ratings
      createdAt: new Date().toISOString(),
    };
    db.products.push(product);
    return product;
  });
}

// Returns the removed product, or null if it isn't a custom product
export function deleteCustomProduct(id) {
  return updateDb((db) => {
    const product = db.products.find((p) => p.id === id);
    if (!product) return null;
    db.products = db.products.filter((p) => p.id !== id);
    return product;
  });
}
