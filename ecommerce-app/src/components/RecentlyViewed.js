"use client";

import ProductCard from "@/components/ProductCard";
import { useRecentlyViewed } from "@/hooks/useRecentlyViewed";

const MAX_SHOWN = 4;

// Hidden until the user has opened at least one product
export default function RecentlyViewed() {
  const items = useRecentlyViewed();
  if (items.length === 0) return null;

  return (
    <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8" aria-labelledby="recent-heading">
      <h2 id="recent-heading" className="text-2xl font-bold text-gray-900">
        Recently viewed
      </h2>
      <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {items.slice(0, MAX_SHOWN).map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </section>
  );
}
