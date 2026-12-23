import { adminKeyError } from "@/lib/api";
import { getProducts } from "@/lib/products";

// GET /api/admin/catalog -> { products: [{ id, title }] }  (admin app only: names for every product)
export async function GET(request) {
  const keyError = adminKeyError(request);
  if (keyError) return keyError;

  const products = await getProducts();
  return Response.json({ products: products.map(({ id, title }) => ({ id, title })) });
}
