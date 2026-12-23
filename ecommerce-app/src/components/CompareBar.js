"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { clearCompare, MAX_COMPARE, useCompareItems } from "@/hooks/useCompare";

// Fixed bar at the bottom of the screen while products are picked for comparison.
// Uses usePathname, so the layout renders it inside <Suspense>.
export default function CompareBar() {
  const items = useCompareItems();
  const pathname = usePathname();

  if (items.length === 0 || pathname === "/compare") return null;

  return (
    <div className="fixed inset-x-0 bottom-0 z-30 border-t border-gray-200 bg-white/95 shadow-[0_-4px_12px_rgba(0,0,0,0.06)] backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center gap-4 px-4 py-3 sm:px-6 lg:px-8">
        <div className="flex gap-2">
          {items.map((item) => (
            <div key={item.id} className="relative h-10 w-10 rounded border border-gray-200 bg-white">
              <Image src={item.image} alt={item.title} fill sizes="40px" className="object-contain p-0.5" />
            </div>
          ))}
        </div>
        <p className="hidden text-sm text-gray-600 sm:block">
          {items.length} of {MAX_COMPARE} selected
        </p>
        <button type="button" onClick={clearCompare} className="ml-auto text-sm text-gray-600 hover:text-gray-900">
          Clear
        </button>
        <Link
          href="/compare"
          className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
        >
          Compare ({items.length})
        </Link>
      </div>
    </div>
  );
}
