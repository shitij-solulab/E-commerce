"use client";

import Image from "next/image";
import Link from "next/link";
import { useCart, useSavedForLater } from "@/hooks/useCart";
import Price from "@/components/Price";
import { toast } from "@/lib/toast";

export default function CartView() {
  const { items, totalItems, totalPrice, updateQuantity, removeFromCart, clearCart } = useCart();
  const { saveForLater } = useSavedForLater();

  return (
    <>
      {items.length === 0 ? (
        <EmptyCart />
      ) : (
        <div className="mt-8 grid gap-8 lg:grid-cols-3">
          <ul className="divide-y divide-gray-200 rounded-xl border border-gray-200 lg:col-span-2">
            {items.map((item) => (
              <CartItem
                key={item.id}
                item={item}
                onQuantityChange={(quantity) => updateQuantity(item.id, quantity)}
                onRemove={() => removeFromCart(item.id)}
                onSaveForLater={() => {
                  saveForLater(item.id);
                  toast("Saved for later", "info");
                }}
              />
            ))}
          </ul>

          <OrderSummary totalItems={totalItems} totalPrice={totalPrice} onClear={clearCart} />
        </div>
      )}
      <SavedForLater />
    </>
  );
}

function SavedForLater() {
  const { savedItems, moveToCart, removeSaved } = useSavedForLater();
  if (savedItems.length === 0) return null;

  return (
    <section className="mt-12" aria-labelledby="saved-heading">
      <h2 id="saved-heading" className="text-xl font-bold text-gray-900">
        Saved for later ({savedItems.length})
      </h2>
      <ul className="mt-4 divide-y divide-gray-200 rounded-xl border border-gray-200">
        {savedItems.map((item) => (
          <li key={item.id} className="flex items-center gap-4 p-4">
            <div className="relative h-16 w-16 shrink-0">
              <Image src={item.image} alt="" fill sizes="64px" className="object-contain" />
            </div>
            <div className="flex-1">
              <Link href={`/products/${item.id}`} className="line-clamp-2 font-medium text-gray-900 hover:text-indigo-600">
                {item.title}
              </Link>
              <p className="mt-1 text-sm text-gray-500">
                <Price amount={item.price} /> × {item.quantity}
              </p>
            </div>
            <div className="flex flex-col items-end gap-2 text-sm sm:flex-row sm:gap-4">
              <button
                type="button"
                onClick={() => {
                  moveToCart(item.id);
                  toast("Moved to cart");
                }}
                className="font-medium text-indigo-600 hover:text-indigo-700"
              >
                Move to cart
              </button>
              <button type="button" onClick={() => removeSaved(item.id)} className="text-red-600 hover:text-red-700">
                Remove
              </button>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

function CartItem({ item, onQuantityChange, onRemove, onSaveForLater }) {
  return (
    <li className="flex gap-4 p-4">
      <div className="relative h-24 w-24 shrink-0">
        <Image src={item.image} alt={item.title} fill sizes="96px" className="object-contain" />
      </div>

      <div className="flex flex-1 flex-col">
        <Link
          href={`/products/${item.id}`}
          className="line-clamp-2 font-medium text-gray-900 hover:text-indigo-600"
        >
          {item.title}
        </Link>
        <p className="mt-1 text-sm text-gray-500"><Price amount={item.price} /> each</p>

        <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-3">
          <QuantityControl quantity={item.quantity} onChange={onQuantityChange} />
          <p className="font-semibold text-gray-900"><Price amount={item.price * item.quantity} /></p>
          <div className="flex gap-4 text-sm">
            <button type="button" onClick={onSaveForLater} className="text-gray-600 hover:text-indigo-600">
              Save for later
            </button>
            <button type="button" onClick={onRemove} className="text-red-600 hover:text-red-700">
              Remove
            </button>
          </div>
        </div>
      </div>
    </li>
  );
}

function QuantityControl({ quantity, onChange }) {
  const buttonClass = "px-3 py-1 text-lg hover:bg-gray-100";

  return (
    <div className="flex items-center rounded-lg border border-gray-300">
      <button
        type="button"
        onClick={() => onChange(quantity - 1)}
        className={buttonClass}
        aria-label="Decrease quantity"
      >
        −
      </button>
      <span className="w-10 text-center" aria-live="polite">
        {quantity}
      </span>
      <button
        type="button"
        onClick={() => onChange(quantity + 1)}
        className={buttonClass}
        aria-label="Increase quantity"
      >
        +
      </button>
    </div>
  );
}

function OrderSummary({ totalItems, totalPrice, onClear }) {
  return (
    <aside className="h-fit rounded-xl border border-gray-200 bg-gray-50 p-6">
      <h2 className="text-lg font-semibold text-gray-900">Order Summary</h2>
      <dl className="mt-4 space-y-2">
        <div className="flex justify-between text-gray-700">
          <dt>Items</dt>
          <dd>{totalItems}</dd>
        </div>
        <div className="flex justify-between border-t border-gray-200 pt-4 text-lg font-bold text-gray-900">
          <dt>Total</dt>
          <dd><Price amount={totalPrice} /></dd>
        </div>
      </dl>
      <Link
        href="/checkout"
        className="mt-6 block w-full rounded-lg bg-indigo-600 py-3 text-center font-semibold text-white hover:bg-indigo-700"
      >
        Proceed to Checkout
      </Link>
      <button
        type="button"
        onClick={onClear}
        className="mt-3 w-full rounded-lg border border-gray-300 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-100"
      >
        Clear cart
      </button>
    </aside>
  );
}

function EmptyCart() {
  return (
    <div className="mt-8 rounded-xl border border-gray-200 p-10 text-center">
      <p className="text-gray-600">Your cart is empty.</p>
      <Link
        href="/products"
        className="mt-6 inline-block rounded-lg bg-indigo-600 px-6 py-3 text-sm font-semibold text-white hover:bg-indigo-700"
      >
        Browse products
      </Link>
    </div>
  );
}
