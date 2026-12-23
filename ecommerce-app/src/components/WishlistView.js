"use client";

import Image from "next/image";
import Link from "next/link";
import { useCart } from "@/hooks/useCart";
import { useWishlist } from "@/hooks/useWishlist";
import Price from "@/components/Price";
import { toast } from "@/lib/toast";

export default function WishlistView() {
  const { items, removeFromWishlist, clearWishlist } = useWishlist();
  const { addToCart } = useCart();

  function moveToCart(item) {
    addToCart(item);
    removeFromWishlist(item.id);
    toast("Moved to cart");
  }

  function remove(item) {
    removeFromWishlist(item.id);
    toast("Removed from wishlist", "info");
  }

  function clearAll() {
    if (!window.confirm("Remove all items from your wishlist?")) return;
    clearWishlist();
    toast("Wishlist cleared", "info");
  }

  if (items.length === 0) {
    return (
      <div className="mt-8 rounded-xl border border-gray-200 p-10 text-center">
        <p className="text-gray-600">Your wishlist is empty. Tap the heart on a product to save it.</p>
        <Link
          href="/products"
          className="mt-6 inline-block rounded-lg bg-indigo-600 px-6 py-3 text-sm font-semibold text-white hover:bg-indigo-700"
        >
          Browse products
        </Link>
      </div>
    );
  }

  return (
    <>
      <div className="mt-6 flex items-center justify-between">
        <p className="text-sm text-gray-600">
          {items.length} {items.length === 1 ? "item" : "items"} saved
        </p>
        <button type="button" onClick={clearAll} className="text-sm font-medium text-red-600 hover:text-red-700">
          Clear wishlist
        </button>
      </div>
      <ul className="mt-4 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {items.map((item) => (
          <li key={item.id} className="flex flex-col rounded-xl border border-gray-200 p-4">
            <Link href={`/products/${item.id}`} className="relative block h-40 w-full">
              <Image src={item.image} alt={item.title} fill sizes="(max-width: 640px) 100vw, 25vw" className="object-contain" />
            </Link>
            <Link
              href={`/products/${item.id}`}
              className="mt-4 line-clamp-2 flex-1 font-medium text-gray-900 hover:text-indigo-600"
            >
              {item.title}
            </Link>
            <p className="mt-2 font-bold text-indigo-600"><Price amount={item.price} /></p>
            <div className="mt-4 space-y-2">
              <button
                type="button"
                onClick={() => moveToCart(item)}
                className="w-full rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
              >
                Move to cart
              </button>
              <button
                type="button"
                onClick={() => remove(item)}
                className="w-full text-sm text-red-600 hover:text-red-700"
              >
                Remove
              </button>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
