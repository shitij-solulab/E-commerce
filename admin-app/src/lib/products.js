import "server-only";
import { storeApi } from "@/lib/store";

// Product id -> title, for showing names next to reviews and questions.
// Comes from the store (Fake Store products + ones added here).
export async function getProductTitles() {
  const { products } = await storeApi("/catalog");
  return new Map(products.map((p) => [p.id, p.title]));
}
