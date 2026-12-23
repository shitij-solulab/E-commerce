import { formatPrice } from "@/lib/format";

// Shared by checkout (preview) and the server (the real charge).
// Returns { discount } or { error } when the order is too small for the coupon.
export function calculateDiscount(coupon, subtotal) {
  if (subtotal < coupon.minSubtotal) {
    return { error: `${coupon.code} needs a subtotal of at least ${formatPrice(coupon.minSubtotal)}.` };
  }
  const raw = coupon.type === "percent" ? (subtotal * coupon.value) / 100 : coupon.value;
  // Round to cents, and never discount more than the order costs
  return { discount: Math.min(Math.round(raw * 100) / 100, subtotal) };
}
