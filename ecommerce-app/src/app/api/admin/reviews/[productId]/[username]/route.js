import { adminKeyError, errorResponse, parseId } from "@/lib/api";
import { deleteReview } from "@/lib/reviews";

// DELETE /api/admin/reviews/:productId/:username  -> 204  (admin app only: remove any user's review)
export async function DELETE(request, { params }) {
  const keyError = adminKeyError(request);
  if (keyError) return keyError;

  const { productId, username } = await params;
  const id = parseId(productId);
  const deleted = id !== null && (await deleteReview(id, decodeURIComponent(username)));
  if (!deleted) return errorResponse("Review not found.", 404);

  return new Response(null, { status: 204 });
}
