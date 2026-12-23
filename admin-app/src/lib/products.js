import "server-only";
import { FAKE_STORE_URL } from "@/config";

// Product id -> title, for showing names next to reviews and questions
export async function getProductTitles() {
  "use cache"; // the catalog rarely changes
  const res = await fetch(`${FAKE_STORE_URL}/products`);
  if (!res.ok) return new Map();
  const products = await res.json();
  return new Map(products.map((p) => [p.id, p.title]));
}
