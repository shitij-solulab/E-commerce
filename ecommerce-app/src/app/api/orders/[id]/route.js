import { errorResponse, parseId, readJson } from "@/lib/api";
import { getOrder, updateOrderStatus } from "@/lib/orders";
import { ORDER_STATUS } from "@/lib/orderStatus";
import { getSession } from "@/lib/session";

// GET   /api/orders/:id                            -> { order }   (login, own orders only)
// PATCH /api/orders/:id  { status: "cancelled" }   -> { order }   (login: cancel a placed order)

// Someone else's order answers 404, so ids of other users' orders aren't revealed
export async function GET(_request, { params }) {
  const session = await getSession();
  if (!session) return errorResponse("Please log in first.", 401);

  const orderId = parseId((await params).id);
  const order = orderId && (await getOrder(session.userId, orderId));
  if (!order) return errorResponse("Order not found.", 404);

  return Response.json({ order });
}

export async function PATCH(request, { params }) {
  const session = await getSession();
  if (!session) return errorResponse("Please log in first.", 401);

  const orderId = parseId((await params).id);
  if (!orderId) return errorResponse("Order not found.", 404);

  const body = await readJson(request);
  if (body?.status !== ORDER_STATUS.CANCELLED) {
    return errorResponse(`Only { "status": "${ORDER_STATUS.CANCELLED}" } is supported.`, 400);
  }

  // Customers may only cancel; other status changes are for admins (api/admin/orders)
  const { order, error, status } = await updateOrderStatus(orderId, ORDER_STATUS.CANCELLED, {
    userId: session.userId,
  });
  if (error) return errorResponse(error, status);

  return Response.json({ order });
}
