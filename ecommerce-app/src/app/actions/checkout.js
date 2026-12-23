"use server";

import { findCoupon } from "@/lib/coupons";
import { validateContact } from "@/lib/contactRules";
import { calculateDiscount } from "@/lib/discount";
import { createOrder } from "@/lib/orders";
import { getProducts } from "@/lib/products";
import { getSession } from "@/lib/session";

const MAX_QUANTITY = 99;

// The cart lives in the browser, so its contents arrive as JSON.
// Only ids and quantities are trusted; prices come from the server.
function parseItems(raw) {
  try {
    const items = JSON.parse(raw);
    if (!Array.isArray(items) || items.length === 0) return null;
    const valid = items.every(
      (item) =>
        Number.isInteger(item.id) &&
        Number.isInteger(item.quantity) &&
        item.quantity >= 1 &&
        item.quantity <= MAX_QUANTITY
    );
    return valid ? items : null;
  } catch {
    return null;
  }
}

export async function placeOrderAction(prevState, formData) {
  // Re-check the session: Server Actions can be called directly, not only from the page
  const session = await getSession();
  if (!session) return { formError: "Your session has expired. Please log in again." };

  const { values, errors } = validateContact((name) => formData.get(name));
  if (Object.keys(errors).length > 0) return { values, errors };

  const items = parseItems(formData.get("items"));
  if (!items) return { values, formError: "Your cart is empty or invalid." };

  const products = await getProducts();
  const productById = new Map(products.map((product) => [product.id, product]));
  if (items.some((item) => !productById.has(item.id))) {
    return { values, formError: "Some products in your cart are no longer available." };
  }

  // Title, image and price come from the server, not from the browser
  const orderItems = items.map(({ id, quantity }) => {
    const { title, image, price } = productById.get(id);
    return { id, title, image, price, quantity };
  });

  // Re-check the coupon here: the discount shown in the browser is only a preview
  const couponCode = formData.get("couponCode")?.toString() ?? "";
  let discount = 0;
  let coupon = null;
  if (couponCode) {
    coupon = findCoupon(couponCode);
    if (!coupon) return { values, formError: "Your coupon code is no longer valid." };
    const subtotal = orderItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const result = calculateDiscount(coupon, subtotal);
    if (result.error) return { values, formError: result.error };
    discount = result.discount;
  }

  try {
    const order = await createOrder({
      userId: session.userId,
      items: orderItems,
      shipping: values,
      discount,
      couponCode: coupon?.code ?? null,
    });
    return { order: { id: order.id, total: order.total, itemCount: order.itemCount, name: values.fullName } };
  } catch {
    return { values, formError: "We couldn't place your order. Please try again." };
  }
}
