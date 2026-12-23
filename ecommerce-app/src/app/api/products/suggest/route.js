import { searchProducts } from "@/lib/products";

const MAX_SUGGESTIONS = 6;
const MAX_QUERY_LENGTH = 100;

// GET /api/products/suggest?q=bag -> { suggestions: [{ id, title, price, image, category }] }
export async function GET(request) {
  const query = (request.nextUrl.searchParams.get("q") ?? "").trim().slice(0, MAX_QUERY_LENGTH);
  if (!query) return Response.json({ suggestions: [] });

  const products = await searchProducts({ query });
  const suggestions = products
    .slice(0, MAX_SUGGESTIONS)
    .map(({ id, title, price, image, category }) => ({ id, title, price, image, category }));

  return Response.json({ suggestions });
}
