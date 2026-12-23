"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { CURRENCIES, DEFAULT_CURRENCY } from "@/lib/format";

export const CURRENCY_STORAGE_KEY = "currency-store";

export const useCurrencyStore = create(
  persist(
    (set) => ({
      currency: DEFAULT_CURRENCY,
      setCurrency: (currency) => {
        if (CURRENCIES[currency]) set({ currency });
      },
    }),
    {
      name: CURRENCY_STORAGE_KEY,
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ currency: state.currency }),
      skipHydration: true, // loaded by <StoreHydrator />, see useCart.js
    }
  )
);

export const { setCurrency } = useCurrencyStore.getState();

export function useCurrency() {
  return useCurrencyStore((state) => state.currency);
}
