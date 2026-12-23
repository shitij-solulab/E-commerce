"use client";

import { setCurrency, useCurrency } from "@/hooks/useCurrency";
import { CURRENCIES } from "@/lib/format";

// onDark: styled for the dark announcement bar
export default function CurrencySelect({ onDark = false }) {
  const currency = useCurrency();

  return (
    <select
      value={currency}
      onChange={(event) => setCurrency(event.target.value)}
      aria-label="Currency"
      className={
        onDark
          ? "cursor-pointer rounded border-0 bg-transparent py-0.5 pl-1 pr-6 text-xs font-medium text-white/80 hover:text-white focus:ring-2 focus:ring-indigo-400 sm:text-sm [&>option]:text-gray-900"
          : "cursor-pointer rounded-full border-0 bg-gray-100 py-1.5 pl-3 pr-8 text-sm font-medium text-gray-700 hover:bg-gray-200 focus:ring-2 focus:ring-indigo-500"
      }
    >
      {Object.entries(CURRENCIES).map(([code, { label }]) => (
        <option key={code} value={code}>
          {label}
        </option>
      ))}
    </select>
  );
}
