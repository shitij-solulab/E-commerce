import { errorResponse } from "@/lib/api";
import { findCoupon } from "@/lib/coupons";
import { getSession } from "@/lib/session";

// GET /api/coupons/:code -> { coupon } or 404
// Used by checkout to preview a discount; the order itself re-checks the code.
// Login only, like checkout, so the codes can't be guessed anonymously.
export async function GET(_request, { params }) {
  if (!(await getSession())) return errorResponse("Please log in first.", 401);

  const { code } = await params;
  const coupon = findCoupon(code);
  if (!coupon) return errorResponse("This coupon code is not valid.", 404);

  return Response.json({ coupon });
}
