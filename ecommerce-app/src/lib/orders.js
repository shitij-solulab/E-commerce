import "server-only";
import { readCollection, updateDb } from "@/lib/db";
import { NEXT_STATUSES, ORDER_STATUS } from "@/lib/orderStatus";

const FIRST_ORDER_ID = 1001;

// order: { id, userId, status, history: [{ status, at }], items: [{ id, title, image, price, quantity }],
//          subtotal, discount, couponCode, total, itemCount, shipping, createdAt }

// Fills in fields that orders saved by older versions don't have
function withDefaults(order) {
  const status = order.status ?? ORDER_STATUS.PLACED;
  const history = order.history ?? [
    { status: ORDER_STATUS.PLACED, at: order.createdAt },
    ...(order.cancelledAt ? [{ status: ORDER_STATUS.CANCELLED, at: order.cancelledAt }] : []),
  ];
  return { discount: 0, couponCode: null, subtotal: order.total, ...order, status, history };
}

// The user's orders, newest first
export async function getOrdersByUser(userId) {
  const orders = await readCollection("orders");
  return orders.filter((order) => order.userId === userId).toReversed().map(withDefaults);
}

// Every order, newest first (admin only)
export async function getAllOrders() {
  const orders = await readCollection("orders");
  return orders.toReversed().map(withDefaults);
}

// Returns null if the order doesn't exist or belongs to someone else
export async function getOrder(userId, orderId) {
  const orders = await readCollection("orders");
  const order = orders.find((o) => o.id === orderId && o.userId === userId);
  return order ? withDefaults(order) : null;
}

// items must already use server prices (see app/actions/checkout.js)
export function createOrder({ userId, items, shipping, discount = 0, couponCode = null }) {
  return updateDb((db) => {
    const lastId = db.orders.at(-1)?.id ?? FIRST_ORDER_ID - 1;
    const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const now = new Date().toISOString();
    const order = {
      id: lastId + 1,
      userId,
      status: ORDER_STATUS.PLACED,
      history: [{ status: ORDER_STATUS.PLACED, at: now }],
      items,
      subtotal,
      discount,
      couponCode,
      total: subtotal - discount,
      itemCount: items.reduce((sum, item) => sum + item.quantity, 0),
      shipping,
      createdAt: now,
    };
    db.orders.push(order);
    return order;
  });
}

// Moves an order to a new status, if that step is allowed (see NEXT_STATUSES).
// Pass userId to limit it to that user's orders.
// Returns { order } or { error, status } (an HTTP status for the API).
export function updateOrderStatus(orderId, nextStatus, { userId } = {}) {
  return updateDb((db) => {
    const stored = db.orders.find((o) => o.id === orderId && (userId === undefined || o.userId === userId));
    if (!stored) return { error: "Order not found.", status: 404 };

    const order = withDefaults(stored);
    if (!NEXT_STATUSES[order.status]?.includes(nextStatus)) {
      return { error: `A ${order.status} order can't be marked as ${nextStatus}.`, status: 409 };
    }

    Object.assign(stored, {
      status: nextStatus,
      history: [...order.history, { status: nextStatus, at: new Date().toISOString() }],
    });
    return { order: withDefaults(stored) };
  });
}
