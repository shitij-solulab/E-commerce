"use client";

import { useEffect, useRef, useState } from "react";
import { useCart } from "@/hooks/useCart";
import { toast } from "@/lib/toast";

const FEEDBACK_MS = 1500;

const SIZES = {
  large: "mt-8 w-full px-6 py-3 sm:w-auto",
  small: "w-full px-4 py-2 text-sm",
};

export default function AddToCartButton({ product, size = "large" }) {
  const { addToCart } = useCart();
  const [added, setAdded] = useState(false);
  const timerRef = useRef(null);

  // Clear the timer if the component unmounts
  useEffect(() => () => clearTimeout(timerRef.current), []);

  function handleClick() {
    addToCart(product);
    toast("Added to cart");
    setAdded(true);
    clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setAdded(false), FEEDBACK_MS);
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      className={`rounded-lg bg-indigo-600 font-semibold text-white hover:bg-indigo-700 ${SIZES[size]}`}
    >
      {added ? "Added ✓" : "Add to Cart"}
    </button>
  );
}
