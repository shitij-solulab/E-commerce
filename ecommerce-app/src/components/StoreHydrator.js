"use client";

import { useEffect } from "react";
import { CART_STORAGE_KEY, useCartStore } from "@/hooks/useCart";
import { CURRENCY_STORAGE_KEY, useCurrencyStore } from "@/hooks/useCurrency";
import { COMPARE_STORAGE_KEY, useCompareStore } from "@/hooks/useCompare";
import { RECENTLY_VIEWED_STORAGE_KEY, useRecentlyViewedStore } from "@/hooks/useRecentlyViewed";
import { WISHLIST_STORAGE_KEY, useWishlistStore } from "@/hooks/useWishlist";

// The stores use skipHydration, so the server and the first browser render
// both start empty (no hydration mismatch). This loads the saved data after
// the page mounts, and reloads it when another tab changes it.
const STORES = {
  [CART_STORAGE_KEY]: useCartStore,
  [WISHLIST_STORAGE_KEY]: useWishlistStore,
  [COMPARE_STORAGE_KEY]: useCompareStore,
  [RECENTLY_VIEWED_STORAGE_KEY]: useRecentlyViewedStore,
  [CURRENCY_STORAGE_KEY]: useCurrencyStore,
};

export default function StoreHydrator() {
  useEffect(() => {
    Object.values(STORES).forEach((store) => store.persist.rehydrate());

    function handleStorage(event) {
      STORES[event.key]?.persist.rehydrate();
    }
    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, []);

  return null;
}
