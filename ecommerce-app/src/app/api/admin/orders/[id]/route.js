import { adminKeyError, errorResponse, parseId, readJson } from "@/lib/api";
import { addOrderNotification } from "@/lib/notifications";
import { updateOrderStatus } from "@/lib/orders";
import { ORDER_STATUS } from "@/lib/orderStatus";

const STATUSES = Object.values(ORDER_STATUS);

// PATCH /api/admin/orders/:id  { status } -> { order }  (admin app only, any user's order)
export async function PATCH(request, { params }) {
  const keyError = adminKeyError(request);
  if (keyError) return keyError;

  const orderId = parseId((await params).id);
  if (!orderId) return errorResponse("Order not found.", 404);

  const body = await readJson(request);
  if (!STATUSES.includes(body?.status)) {
    return errorResponse(`status must be one of: ${STATUSES.join(", ")}.`, 400);
  }

  const { order, error, status } = await updateOrderStatus(orderId, body.status);
  if (error) return errorResponse(error, status);

  // Let the customer know (shown in their header bell)
  await addOrderNotification({ userId: order.userId, orderId: order.id, status: order.status });
  return Response.json({ order });
}
