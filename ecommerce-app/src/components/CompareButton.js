"use client";

import { MAX_COMPARE, toggleCompare, useIsInCompare } from "@/hooks/useCompare";
import { toast } from "@/lib/toast";

const MESSAGES = {
  added: ["Added to compare", "success"],
  removed: ["Removed from compare", "info"],
  full: [`You can compare up to ${MAX_COMPARE} products`, "error"],
};

export default function CompareButton({ product }) {
  const isSelected = useIsInCompare(product.id);

  function handleClick() {
    const [message, type] = MESSAGES[toggleCompare(product)];
    toast(message, type);
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-pressed={isSelected}
      className={`text-sm font-medium ${isSelected ? "text-indigo-600" : "text-gray-500 hover:text-indigo-600"}`}
    >
      {isSelected ? "✓ Comparing" : "+ Compare"}
    </button>
  );
}
