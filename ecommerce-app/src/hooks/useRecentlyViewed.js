"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

export const RECENTLY_VIEWED_STORAGE_KEY = "recently-viewed-store";

const MAX_ITEMS = 8;

// items: products the user opened, most recent first
export const useRecentlyViewedStore = create(
  persist(
    (set) => ({
      items: [],

      // Moves the product to the front (no duplicates) and keeps the newest MAX_ITEMS
      addViewed: ({ id, title, price, image, category, rating }) =>
        set((state) => ({
          items: [
            { id, title, price, image, category, rating },
            ...state.items.filter((item) => item.id !== id),
          ].slice(0, MAX_ITEMS),
        })),
    }),
    {
      name: RECENTLY_VIEWED_STORAGE_KEY,
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ items: state.items }),
      skipHydration: true, // loaded by <StoreHydrator />, see useCart.js
    }
  )
);

export const { addViewed } = useRecentlyViewedStore.getState();

export function useRecentlyViewed() {
  return useRecentlyViewedStore((state) => state.items);
}
