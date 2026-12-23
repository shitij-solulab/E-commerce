import { adminKeyError } from "@/lib/api";
import { getAllOrders } from "@/lib/orders";

// GET /api/admin/orders -> { orders }  (admin app only)
export async function GET(request) {
  const keyError = adminKeyError(request);
  if (keyError) return keyError;

  return Response.json({ orders: await getAllOrders() });
}
