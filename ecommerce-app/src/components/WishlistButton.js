"use client";

import { useIsInWishlist, useWishlist } from "@/hooks/useWishlist";
import { toast } from "@/lib/toast";

export default function WishlistButton({ product, className = "" }) {
  const { toggleWishlist } = useWishlist();
  const isSaved = useIsInWishlist(product.id);

  function handleClick() {
    toggleWishlist(product);
    toast(isSaved ? "Removed from wishlist" : "Saved to wishlist", isSaved ? "info" : "success");
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-pressed={isSaved}
      aria-label={isSaved ? "Remove from wishlist" : "Add to wishlist"}
      className={`rounded-full bg-white p-2 shadow-sm ring-1 ring-gray-200 transition hover:scale-110 ${className}`}
    >
      <svg
        className={`h-5 w-5 ${isSaved ? "fill-red-500 text-red-500" : "fill-none text-gray-500"}`}
        viewBox="0 0 24 24"
        stroke="currentColor"
        strokeWidth={2}
        aria-hidden="true"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z"
        />
      </svg>
    </button>
  );
}
