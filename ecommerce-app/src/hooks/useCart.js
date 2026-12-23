"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

export const CART_STORAGE_KEY = "cart-store";

// items: [{ id, title, price, image, quantity }]
// savedItems: the same shape, for items moved out of the cart with "Save for later"
export const useCartStore = create(
  persist(
    (set) => ({
      items: [],
      savedItems: [],

      addToCart: ({ id, title, price, image }) =>
        set((state) => {
          const existing = state.items.find((item) => item.id === id);
          if (existing) {
            return {
              items: state.items.map((item) =>
                item.id === id ? { ...item, quantity: item.quantity + 1 } : item
              ),
            };
          }
          return { items: [...state.items, { id, title, price, image, quantity: 1 }] };
        }),

      updateQuantity: (id, quantity) =>
        set((state) => ({
          items:
            quantity < 1
              ? state.items.filter((item) => item.id !== id)
              : state.items.map((item) => (item.id === id ? { ...item, quantity } : item)),
        })),

      removeFromCart: (id) =>
        set((state) => ({ items: state.items.filter((item) => item.id !== id) })),

      clearCart: () => set({ items: [] }),

      // Moves an item between the cart and the saved list, keeping its quantity
      saveForLater: (id) =>
        set((state) => moveItem(id, state.items, state.savedItems, (items, savedItems) => ({ items, savedItems }))),

      moveToCart: (id) =>
        set((state) => moveItem(id, state.savedItems, state.items, (savedItems, items) => ({ items, savedItems }))),

      removeSaved: (id) =>
        set((state) => ({ savedItems: state.savedItems.filter((item) => item.id !== id) })),
    }),
    {
      name: CART_STORAGE_KEY,
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ items: state.items, savedItems: state.savedItems }), // save only the data, not the functions
      // Don't read localStorage while the store is created: the server has no
      // localStorage, so both must start empty to avoid a hydration mismatch.
      // <StoreHydrator /> loads the saved cart after the page mounts.
      skipHydration: true,
    }
  )
);

// Actions never change, so they are read once instead of subscribed to
const { addToCart, updateQuantity, removeFromCart, clearCart, saveForLater, moveToCart, removeSaved } =
  useCartStore.getState();

// Same API as before, so components don't need to know about Zustand
export function useCart() {
  const items = useCartStore((state) => state.items);

  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
  const totalPrice = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

  return { items, totalItems, totalPrice, addToCart, updateQuantity, removeFromCart, clearCart };
}

export function useSavedForLater() {
  const savedItems = useCartStore((state) => state.savedItems);
  return { savedItems, saveForLater, moveToCart, removeSaved };
}

// Takes the item out of `from` and adds it to `to` (merging quantities if it is already there)
function moveItem(id, from, to, toState) {
  const item = from.find((i) => i.id === id);
  if (!item) return {};
  const existing = to.find((i) => i.id === id);
  const nextTo = existing
    ? to.map((i) => (i.id === id ? { ...i, quantity: i.quantity + item.quantity } : i))
    : [...to, item];
  return toState(from.filter((i) => i.id !== id), nextTo);
}
