import "server-only";

// The codes live only on the server, so they can't be read from the page's JavaScript.
// type "percent": value is a percentage; type "fixed": value is a dollar amount.
const COUPONS = {
  SAVE10: { type: "percent", value: 10, minSubtotal: 0, description: "10% off your order" },
  WELCOME15: { type: "percent", value: 15, minSubtotal: 50, description: "15% off orders over $50" },
  FLAT20: { type: "fixed", value: 20, minSubtotal: 100, description: "$20 off orders over $100" },
};

// Codes are case-insensitive. Returns null for an unknown code.
export function findCoupon(code) {
  const normalized = String(code ?? "").trim().toUpperCase();
  const coupon = COUPONS[normalized];
  return coupon ? { code: normalized, ...coupon } : null;
}
