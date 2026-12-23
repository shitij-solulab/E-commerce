import { errorResponse, findProductId, readJson } from "@/lib/api";
import { validateReview } from "@/lib/reviewRules";
import { deleteReview, getReviews, saveReview } from "@/lib/reviews";
import { getSession } from "@/lib/session";

// GET    /api/products/:id/reviews  -> { reviews }   (public)
// PUT    /api/products/:id/reviews  -> { review }    (login: create or update my review)
// DELETE /api/products/:id/reviews  -> 204           (login: delete my review)

export async function GET(_request, { params }) {
  const productId = await findProductId(params);
  if (!productId) return errorResponse("Product not found.", 404);

  const session = await getSession();
  return Response.json({ reviews: await getReviews(productId, session?.username) });
}

export async function PUT(request, { params }) {
  const session = await getSession();
  if (!session) return errorResponse("Please log in to write a review.", 401);

  const productId = await findProductId(params);
  if (!productId) return errorResponse("Product not found.", 404);

  const body = await readJson(request);
  if (body === undefined) return errorResponse("Request body must be JSON.", 400);

  const { values, errors } = validateReview(body);
  if (Object.keys(errors).length > 0) return Response.json({ errors }, { status: 422 });

  // The username comes from the session, never from the request body
  const { review, created } = await saveReview(productId, session.username, values);
  return Response.json({ review }, { status: created ? 201 : 200 });
}

export async function DELETE(_request, { params }) {
  const session = await getSession();
  if (!session) return errorResponse("Please log in first.", 401);

  const productId = await findProductId(params);
  if (!productId) return errorResponse("Product not found.", 404);

  const deleted = await deleteReview(productId, session.username);
  if (!deleted) return errorResponse("You have no review for this product.", 404);

  return new Response(null, { status: 204 });
}
