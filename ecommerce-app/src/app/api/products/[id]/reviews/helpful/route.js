import { errorResponse, findProductId, readJson } from "@/lib/api";
import { toggleHelpful } from "@/lib/reviews";
import { getSession } from "@/lib/session";

// POST /api/products/:id/reviews/helpful  { author } -> { review }
// Toggles the logged-in user's "helpful" vote on author's review.
export async function POST(request, { params }) {
  const session = await getSession();
  if (!session) return errorResponse("Please log in to vote.", 401);

  const productId = await findProductId(params);
  if (!productId) return errorResponse("Product not found.", 404);

  const body = await readJson(request);
  if (typeof body?.author !== "string" || !body.author) return errorResponse("author is required.", 400);

  const { review, error, status } = await toggleHelpful(productId, body.author, session.username);
  if (error) return errorResponse(error, status);

  return Response.json({ review });
}
