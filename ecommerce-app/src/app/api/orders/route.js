import { getOrdersByUser } from "@/lib/orders";
import { getSession } from "@/lib/session";

// GET /api/orders -> { orders } for the logged-in user, newest first.
// Orders are created by the checkout Server Action (app/actions/checkout.js).
export async function GET() {
  const session = await getSession();
  if (!session) return Response.json({ error: "Please log in first." }, { status: 401 });

  return Response.json({ orders: await getOrdersByUser(session.userId) });
}
