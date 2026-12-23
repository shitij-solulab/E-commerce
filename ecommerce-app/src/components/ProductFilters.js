"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import SearchBox from "@/components/SearchBox";
import { SORT_OPTIONS } from "@/config/site";
import { buildProductsUrl } from "@/lib/productFilters";

const SEARCH_DELAY_MS = 300;
const fieldClass =
  "rounded-lg border border-gray-300 px-3 py-2.5 focus:border-indigo-500 focus:outline-none";

// filters: { category, query, sort, minPrice, maxPrice } read from the URL
export default function ProductFilters({ categories, filters }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const timerRef = useRef(null);

  function navigate(changes) {
    startTransition(() => {
      router.replace(buildProductsUrl(filters, changes), { scroll: false });
    });
  }

  // The search box text. Synced with the URL only when the URL's query changes
  // from somewhere else (e.g. clicking "Products" in the header clears it).
  const [searchText, setSearchText] = useState(filters.query);
  const [lastQuery, setLastQuery] = useState(filters.query);
  if (filters.query !== lastQuery) {
    setLastQuery(filters.query);
    if (filters.query !== searchText.trim()) setSearchText(filters.query);
  }

  useEffect(() => () => clearTimeout(timerRef.current), []);

  // Wait until the user stops typing, then update the URL
  function handleSearchChange(text) {
    setSearchText(text);
    const query = text.trim();
    clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => navigate({ query }), SEARCH_DELAY_MS);
  }

  function handlePriceSubmit(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const toPrice = (value) => (value === "" ? null : Number(value));
    navigate({ minPrice: toPrice(form.get("min")), maxPrice: toPrice(form.get("max")) });
  }

  return (
    <div className="mt-6 space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row">
        <SearchBox value={searchText} onChange={handleSearchChange} isPending={isPending} className={fieldClass} />

        <label htmlFor="product-sort" className="sr-only">
          Sort products
        </label>
        <select
          id="product-sort"
          value={filters.sort}
          onChange={(event) => navigate({ sort: event.target.value })}
          className={`bg-white ${fieldClass}`}
        >
          {SORT_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>

      {/* key resets the inputs when the price range in the URL changes */}
      <form
        key={`${filters.minPrice}-${filters.maxPrice}`}
        onSubmit={handlePriceSubmit}
        className="flex flex-wrap items-center gap-2"
        aria-label="Price range"
      >
        <PriceInput name="min" label="Min price" defaultValue={filters.minPrice} />
        <span className="text-gray-400">–</span>
        <PriceInput name="max" label="Max price" defaultValue={filters.maxPrice} />
        <button
          type="submit"
          className="rounded-lg bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-700 dark:text-gray-50"
        >
          Apply
        </button>
        {(filters.minPrice !== null || filters.maxPrice !== null) && (
          <button
            type="button"
            onClick={() => navigate({ minPrice: null, maxPrice: null })}
            className="text-sm text-gray-600 hover:text-indigo-600"
          >
            Clear price
          </button>
        )}
      </form>

      <nav aria-label="Product categories" className="flex flex-wrap gap-2">
        <CategoryLink
          label="All"
          href={buildProductsUrl(filters, { category: "" })}
          isActive={!filters.category}
        />
        {categories.map((category) => (
          <CategoryLink
            key={category}
            label={category}
            href={buildProductsUrl(filters, { category })}
            isActive={category === filters.category}
          />
        ))}
      </nav>
    </div>
  );
}

function PriceInput({ name, label, defaultValue }) {
  return (
    <>
      <label htmlFor={`price-${name}`} className="sr-only">
        {label}
      </label>
      <input
        id={`price-${name}`}
        name={name}
        type="number"
        min="0"
        step="0.01"
        inputMode="decimal"
        placeholder={name === "min" ? "Min $" : "Max $"}
        defaultValue={defaultValue ?? ""}
        className={`w-28 ${fieldClass} py-2`}
      />
    </>
  );
}

function CategoryLink({ label, href, isActive }) {
  return (
    <Link
      href={href}
      scroll={false}
      aria-current={isActive ? "page" : undefined}
      className={`rounded-full border px-4 py-1.5 text-sm capitalize transition ${
        isActive
          ? "border-indigo-600 bg-indigo-600 text-white"
          : "border-gray-300 text-gray-700 hover:border-indigo-600 hover:text-indigo-600"
      }`}
    >
      {label}
    </Link>
  );
}
