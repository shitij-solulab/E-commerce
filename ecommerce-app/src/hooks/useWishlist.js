"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

export const WISHLIST_STORAGE_KEY = "wishlist-store";

// items: [{ id, title, price, image, category }]
export const useWishlistStore = create(
  persist(
    (set) => ({
      items: [],

      // Adds the product, or removes it if it is already saved
      toggleWishlist: ({ id, title, price, image, category }) =>
        set((state) =>
          state.items.some((item) => item.id === id)
            ? { items: state.items.filter((item) => item.id !== id) }
            : { items: [...state.items, { id, title, price, image, category }] }
        ),

      removeFromWishlist: (id) =>
        set((state) => ({ items: state.items.filter((item) => item.id !== id) })),

      clearWishlist: () => set({ items: [] }),
    }),
    {
      name: WISHLIST_STORAGE_KEY,
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ items: state.items }),
      skipHydration: true, // loaded by <StoreHydrator />, see useCart.js
    }
  )
);

const { toggleWishlist, removeFromWishlist, clearWishlist } = useWishlistStore.getState();

export function useWishlist() {
  const items = useWishlistStore((state) => state.items);
  return { items, count: items.length, toggleWishlist, removeFromWishlist, clearWishlist };
}

// Subscribes to a single boolean, so only this product's button re-renders
export function useIsInWishlist(id) {
  return useWishlistStore((state) => state.items.some((item) => item.id === id));
}
