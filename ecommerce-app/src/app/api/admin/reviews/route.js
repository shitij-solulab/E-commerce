import { adminKeyError } from "@/lib/api";
import { getAllReviews } from "@/lib/reviews";

// GET /api/admin/reviews -> { reviews }  (admin app only, newest first)
export async function GET(request) {
  const keyError = adminKeyError(request);
  if (keyError) return keyError;

  return Response.json({ reviews: await getAllReviews() });
}
