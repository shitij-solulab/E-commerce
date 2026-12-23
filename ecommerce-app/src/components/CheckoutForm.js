"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { placeOrderAction } from "@/app/actions/checkout";
import { useCart } from "@/hooks/useCart";
import { calculateDiscount } from "@/lib/discount";
import Price from "@/components/Price";
import { toast } from "@/lib/toast";

const inputClass =
  "mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-indigo-500 focus:outline-none aria-invalid:border-red-500";

// defaults: the logged-in user's saved details, used to pre-fill the form
// addresses: their saved addresses (see /profile); picking one fills in the address fields
export default function CheckoutForm({ defaults, addresses = [], defaultAddressId }) {
  const formRef = useRef(null);
  const { items, totalPrice, clearCart } = useCart();
  const [state, formAction, isPending] = useActionState(placeOrderAction, {});
  const [coupon, setCoupon] = useState(null); // the applied coupon, from /api/coupons

  // The server has saved the order: empty the cart
  const orderId = state.order?.id;
  useEffect(() => {
    if (!orderId) return;
    clearCart();
    toast("Order placed successfully");
  }, [orderId, clearCart]);

  if (state.order) return <OrderConfirmation order={state.order} />;

  if (items.length === 0) {
    return (
      <div className="mt-8 rounded-xl border border-gray-200 p-10 text-center">
        <p className="text-gray-600">Your cart is empty.</p>
        <Link href="/products" className="mt-6 inline-block font-medium text-indigo-600 hover:text-indigo-700">
          Browse products
        </Link>
      </div>
    );
  }

  // A coupon can stop applying if items are removed, so it is re-checked on every render
  const couponResult = coupon ? calculateDiscount(coupon, totalPrice) : null;
  const discount = couponResult?.discount ?? 0;
  const total = totalPrice - discount;

  const values = state.values ?? defaults;
  const errors = state.errors ?? {};
  const cartPayload = JSON.stringify(items.map(({ id, quantity }) => ({ id, quantity })));

  return (
    <div className="mt-8 grid gap-8 lg:grid-cols-3">
      <form
        ref={formRef}
        action={formAction}
        noValidate
        className="space-y-5 rounded-xl border border-gray-200 p-6 lg:col-span-2"
      >
        <input type="hidden" name="items" value={cartPayload} />
        <input type="hidden" name="couponCode" value={couponResult?.discount !== undefined ? coupon.code : ""} />
        <h2 className="text-lg font-semibold text-gray-900">Shipping details</h2>
        {addresses.length > 0 && (
          <AddressPicker addresses={addresses} defaultAddressId={defaultAddressId} formRef={formRef} />
        )}

        <div className="grid gap-5 sm:grid-cols-2">
          <Field name="fullName" label="Full name" autoComplete="name" values={values} errors={errors} />
          <Field name="email" label="Email" type="email" autoComplete="email" values={values} errors={errors} />
          <Field name="phone" label="Phone" type="tel" autoComplete="tel" values={values} errors={errors} />
          <Field name="street" label="Street address" autoComplete="street-address" values={values} errors={errors} />
          <Field name="city" label="City" autoComplete="address-level2" values={values} errors={errors} />
          <Field name="zipcode" label="ZIP code" autoComplete="postal-code" values={values} errors={errors} />
        </div>

        {state.formError && (
          <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
            {state.formError}
          </p>
        )}

        <button
          type="submit"
          disabled={isPending}
          className="w-full rounded-lg bg-indigo-600 py-3 font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
        >
          {isPending ? "Placing order..." : <>Place order · <Price amount={total} /></>}
        </button>
      </form>

      <aside className="h-fit rounded-xl border border-gray-200 bg-gray-50 p-6">
        <h2 className="text-lg font-semibold text-gray-900">Order Summary</h2>
        <ul className="mt-4 divide-y divide-gray-200">
          {items.map((item) => (
            <li key={item.id} className="flex items-center gap-3 py-3">
              <div className="relative h-12 w-12 shrink-0">
                <Image src={item.image} alt="" fill sizes="48px" className="object-contain" />
              </div>
              <p className="line-clamp-2 flex-1 text-sm text-gray-700">
                {item.title} <span className="text-gray-500">× {item.quantity}</span>
              </p>
              <p className="text-sm font-medium"><Price amount={item.price * item.quantity} /></p>
            </li>
          ))}
        </ul>
        <CouponField coupon={coupon} error={couponResult?.error} onApply={setCoupon} onRemove={() => setCoupon(null)} />

        <dl className="mt-4 space-y-2 border-t border-gray-200 pt-4 text-sm">
          <div className="flex justify-between text-gray-600">
            <dt>Subtotal</dt>
            <dd><Price amount={totalPrice} /></dd>
          </div>
          {discount > 0 && (
            <div className="flex justify-between text-green-700">
              <dt>Discount ({coupon.code})</dt>
              <dd>−<Price amount={discount} /></dd>
            </div>
          )}
          <div className="flex justify-between pt-2 text-lg font-bold text-gray-900">
            <dt>Total</dt>
            <dd><Price amount={total} /></dd>
          </div>
        </dl>
        <p className="mt-2 text-xs text-gray-500">You will be charged in USD.</p>
      </aside>
    </div>
  );
}

// The address inputs are uncontrolled (so the server action can read them), so
// picking an address writes the values straight into them.
function AddressPicker({ addresses, defaultAddressId, formRef }) {
  function handleChange(event) {
    const address = addresses.find((a) => a.id === Number(event.target.value));
    if (!address) return;
    const { elements } = formRef.current;
    for (const name of ["street", "city", "zipcode"]) elements[name].value = address[name];
  }

  return (
    <div>
      <label htmlFor="saved-address" className="block text-sm font-medium text-gray-700">
        Saved address
      </label>
      <select
        id="saved-address"
        defaultValue={defaultAddressId ?? ""}
        onChange={handleChange}
        className="mt-1 w-full rounded-lg border border-gray-300 bg-white px-3 py-2 focus:border-indigo-500 focus:outline-none"
      >
        <option value="" disabled>
          Choose an address
        </option>
        {addresses.map((address) => (
          <option key={address.id} value={address.id}>
            {address.label} · {address.street}, {address.city}
          </option>
        ))}
      </select>
    </div>
  );
}

// Checks the code with the API and shows the result. The server checks it again when the order is placed.
function CouponField({ coupon, error, onApply, onRemove }) {
  const [code, setCode] = useState("");
  const [lookupError, setLookupError] = useState("");
  const [isChecking, setIsChecking] = useState(false);

  async function apply() {
    const trimmed = code.trim();
    if (!trimmed) return;
    setIsChecking(true);
    setLookupError("");
    try {
      const res = await fetch(`/api/coupons/${encodeURIComponent(trimmed)}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      onApply(data.coupon);
      setCode("");
      toast(`Coupon ${data.coupon.code} applied`);
    } catch (err) {
      setLookupError(err.message || "Couldn't check this code. Please try again.");
    } finally {
      setIsChecking(false);
    }
  }

  if (coupon) {
    return (
      <div className="mt-4 rounded-lg border border-green-200 bg-green-50 p-3 text-sm">
        <div className="flex items-center justify-between">
          <p className="font-medium text-green-800">
            {coupon.code} <span className="font-normal">· {coupon.description}</span>
          </p>
          <button type="button" onClick={onRemove} className="font-medium text-gray-600 hover:text-gray-900">
            Remove
          </button>
        </div>
        {error && <p className="mt-1 text-red-600">{error}</p>}
      </div>
    );
  }

  return (
    <div className="mt-4">
      <label htmlFor="coupon" className="block text-sm font-medium text-gray-700">
        Coupon code
      </label>
      <div className="mt-1 flex gap-2">
        <input
          id="coupon"
          value={code}
          onChange={(e) => setCode(e.target.value)}
          // Pressing Enter applies the code
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              apply();
            }
          }}
          aria-invalid={Boolean(lookupError)}
          aria-describedby={lookupError ? "coupon-error" : undefined}
          className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm uppercase focus:border-indigo-500 focus:outline-none"
        />
        <button
          type="button"
          onClick={apply}
          disabled={isChecking || !code.trim()}
          className="rounded-lg border border-gray-300 bg-white px-4 text-sm font-medium text-gray-700 hover:bg-gray-100 disabled:opacity-60"
        >
          {isChecking ? "..." : "Apply"}
        </button>
      </div>
      {lookupError && (
        <p id="coupon-error" className="mt-1 text-sm text-red-600">
          {lookupError}
        </p>
      )}
    </div>
  );
}

function Field({ name, label, type = "text", autoComplete, values, errors }) {
  const errorId = `${name}-error`;
  return (
    <div>
      <label htmlFor={name} className="block text-sm font-medium text-gray-700">
        {label}
      </label>
      <input
        id={name}
        name={name}
        type={type}
        autoComplete={autoComplete}
        defaultValue={values?.[name] ?? ""}
        aria-invalid={Boolean(errors[name])}
        aria-describedby={errors[name] ? errorId : undefined}
        className={inputClass}
      />
      {errors[name] && (
        <p id={errorId} className="mt-1 text-sm text-red-600">
          {errors[name]}
        </p>
      )}
    </div>
  );
}

function OrderConfirmation({ order }) {
  return (
    <div className="mt-8 rounded-xl border border-green-200 bg-green-50 p-10 text-center">
      <p className="text-4xl" aria-hidden="true">✓</p>
      <h2 className="mt-2 text-2xl font-bold text-gray-900">Thank you, {order.name}!</h2>
      <p className="mt-2 text-gray-700">
        Order <strong>#{order.id}</strong> for {order.itemCount} {order.itemCount === 1 ? "item" : "items"} (
        <Price amount={order.total} />) has been placed.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link
          href="/orders"
          className="rounded-lg border border-gray-300 bg-white px-6 py-3 text-sm font-semibold text-gray-700 hover:bg-gray-100"
        >
          View my orders
        </Link>
        <Link
          href="/products"
          className="rounded-lg bg-indigo-600 px-6 py-3 text-sm font-semibold text-white hover:bg-indigo-700"
        >
          Continue shopping
        </Link>
      </div>
    </div>
  );
}
