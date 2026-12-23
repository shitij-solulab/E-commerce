// Order statuses, shared by server code and the admin/timeline UI

export const ORDER_STATUS = {
  PLACED: "placed",
  SHIPPED: "shipped",
  DELIVERED: "delivered",
  CANCELLED: "cancelled",
};

// The normal path an order follows (cancelled is a side exit from "placed")
export const STATUS_STEPS = [ORDER_STATUS.PLACED, ORDER_STATUS.SHIPPED, ORDER_STATUS.DELIVERED];

// Which statuses an order can move to from each status
export const NEXT_STATUSES = {
  [ORDER_STATUS.PLACED]: [ORDER_STATUS.SHIPPED, ORDER_STATUS.CANCELLED],
  [ORDER_STATUS.SHIPPED]: [ORDER_STATUS.DELIVERED],
  [ORDER_STATUS.DELIVERED]: [],
  [ORDER_STATUS.CANCELLED]: [],
};

export const STATUS_LABELS = {
  [ORDER_STATUS.PLACED]: "Placed",
  [ORDER_STATUS.SHIPPED]: "Shipped",
  [ORDER_STATUS.DELIVERED]: "Delivered",
  [ORDER_STATUS.CANCELLED]: "Cancelled",
};
