"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

export const COMPARE_STORAGE_KEY = "compare-store";
export const MAX_COMPARE = 3;

export const useCompareStore = create(
  persist(
    (set, get) => ({
      items: [],

      // Returns "added", "removed" or "full" so the caller can show a message
      toggleCompare: ({ id, title, price, image, category, rating, description }) => {
        const { items } = get();
        if (items.some((item) => item.id === id)) {
          set({ items: items.filter((item) => item.id !== id) });
          return "removed";
        }
        if (items.length >= MAX_COMPARE) return "full";
        set({ items: [...items, { id, title, price, image, category, rating, description }] });
        return "added";
      },

      removeFromCompare: (id) => set((state) => ({ items: state.items.filter((item) => item.id !== id) })),

      clearCompare: () => set({ items: [] }),
    }),
    {
      name: COMPARE_STORAGE_KEY,
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ items: state.items }),
      skipHydration: true, // loaded by <StoreHydrator />, see useCart.js
    }
  )
);

export const { toggleCompare, removeFromCompare, clearCompare } = useCompareStore.getState();

export function useCompareItems() {
  return useCompareStore((state) => state.items);
}

export function useIsInCompare(id) {
  return useCompareStore((state) => state.items.some((item) => item.id === id));
}
