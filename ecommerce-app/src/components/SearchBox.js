"use client";

import { useEffect, useId, useRef, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import Price from "@/components/Price";

const SUGGEST_DELAY_MS = 200;

// A search input with a dropdown of matching products (ARIA combobox pattern).
// Typing still filters the page through onChange; the dropdown jumps straight to a product.
export default function SearchBox({ value, onChange, isPending, className }) {
  const router = useRouter();
  const listId = useId();
  const [suggestions, setSuggestions] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const timerRef = useRef(null);
  const requestRef = useRef(null);

  // Stop pending work when the component unmounts
  useEffect(
    () => () => {
      clearTimeout(timerRef.current);
      requestRef.current?.abort();
    },
    []
  );

  function loadSuggestions(text) {
    clearTimeout(timerRef.current);
    requestRef.current?.abort(); // an older, slower answer must not replace a newer one
    const query = text.trim();
    if (!query) {
      setSuggestions([]);
      return;
    }

    timerRef.current = setTimeout(async () => {
      const controller = new AbortController();
      requestRef.current = controller;
      try {
        const res = await fetch(`/api/products/suggest?q=${encodeURIComponent(query)}`, {
          signal: controller.signal,
        });
        if (!res.ok) return;
        const data = await res.json();
        setSuggestions(data.suggestions);
        setActiveIndex(-1);
      } catch (error) {
        if (error.name !== "AbortError") setSuggestions([]);
      }
    }, SUGGEST_DELAY_MS);
  }

  function handleChange(event) {
    onChange(event.target.value);
    loadSuggestions(event.target.value);
    setIsOpen(true);
  }

  function openProduct(product) {
    setIsOpen(false);
    router.push(`/products/${product.id}`);
  }

  const showList = isOpen && value.trim() !== "" && suggestions.length > 0;

  function handleKeyDown(event) {
    if (!showList) {
      if (event.key === "ArrowDown" && suggestions.length > 0) setIsOpen(true);
      return;
    }
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActiveIndex((i) => (i + 1) % suggestions.length);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex((i) => (i <= 0 ? suggestions.length - 1 : i - 1));
    } else if (event.key === "Enter" && activeIndex >= 0) {
      event.preventDefault();
      openProduct(suggestions[activeIndex]);
    } else if (event.key === "Escape") {
      setIsOpen(false);
    }
  }


  return (
    <div className="relative flex-1 sm:max-w-md">
      <label htmlFor="product-search" className="sr-only">
        Search products
      </label>
      <input
        id="product-search"
        type="search"
        role="combobox"
        aria-expanded={showList}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={showList && activeIndex >= 0 ? `${listId}-${activeIndex}` : undefined}
        autoComplete="off"
        value={value}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        onFocus={() => setIsOpen(true)}
        onBlur={() => setIsOpen(false)}
        placeholder="Search products..."
        className={`w-full ${className}`}
      />
      {isPending && (
        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-gray-400">Loading...</span>
      )}

      {showList && (
        <ul
          id={listId}
          role="listbox"
          aria-label="Product suggestions"
          className="absolute z-20 mt-1 w-full overflow-hidden rounded-lg border border-gray-200 bg-white shadow-lg"
        >
          {suggestions.map((product, index) => (
            <li
              key={product.id}
              id={`${listId}-${index}`}
              role="option"
              aria-selected={index === activeIndex}
              // mousedown (not click) fires before the input's blur closes the list
              onMouseDown={(event) => {
                event.preventDefault();
                openProduct(product);
              }}
              onMouseEnter={() => setActiveIndex(index)}
              className={`flex cursor-pointer items-center gap-3 px-3 py-2 ${index === activeIndex ? "bg-indigo-50" : ""}`}
            >
              <div className="relative h-10 w-10 shrink-0">
                <Image src={product.image} alt="" fill sizes="40px" className="object-contain" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm text-gray-900">{product.title}</p>
                <p className="text-xs capitalize text-gray-500">{product.category}</p>
              </div>
              <p className="text-sm font-medium text-indigo-600"><Price amount={product.price} /></p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
