"use client";

import Image from "next/image";
import Link from "next/link";
import AddToCartButton from "@/components/AddToCartButton";
import { clearCompare, removeFromCompare, useCompareItems } from "@/hooks/useCompare";
import Price from "@/components/Price";

// Each row compares one detail across the chosen products.
// best: which product wins this row (highlighted), or null.
const ROWS = [
  {
    label: "Price",
    render: (p) => <Price amount={p.price} />,
    best: (items) => Math.min(...items.map((p) => p.price)),
    value: (p) => p.price,
  },
  {
    label: "Rating",
    render: (p) => `★ ${p.rating.rate} (${p.rating.count})`,
    best: (items) => Math.max(...items.map((p) => p.rating.rate)),
    value: (p) => p.rating.rate,
  },
  { label: "Category", render: (p) => <span className="capitalize">{p.category}</span> },
  { label: "Description", render: (p) => <span className="line-clamp-5 text-sm">{p.description}</span> },
];

export default function CompareView() {
  const items = useCompareItems();

  if (items.length === 0) {
    return (
      <div className="mt-8 rounded-xl border border-gray-200 p-10 text-center">
        <p className="text-gray-600">Pick products to compare with the &ldquo;+ Compare&rdquo; button on each product.</p>
        <Link
          href="/products"
          className="mt-6 inline-block rounded-lg bg-indigo-600 px-6 py-3 text-sm font-semibold text-white hover:bg-indigo-700"
        >
          Browse products
        </Link>
      </div>
    );
  }

  return (
    <>
      <div className="mt-4 flex justify-end">
        <button type="button" onClick={clearCompare} className="text-sm font-medium text-red-600 hover:text-red-700">
          Clear all
        </button>
      </div>
      <div className="mt-4 overflow-x-auto rounded-xl border border-gray-200">
        <table className="w-full min-w-[40rem] table-fixed text-left">
          <caption className="sr-only">Product comparison</caption>
          <thead>
            <tr className="border-b border-gray-200">
              <th scope="col" className="w-32 p-4 text-sm font-medium text-gray-500">
                Product
              </th>
              {items.map((product) => (
                <th key={product.id} scope="col" className="p-4 align-top font-normal">
                  <div className="relative mx-auto h-32 w-32">
                    <Image src={product.image} alt="" fill sizes="128px" className="object-contain" />
                  </div>
                  <Link
                    href={`/products/${product.id}`}
                    className="mt-3 line-clamp-2 font-medium text-gray-900 hover:text-indigo-600"
                  >
                    {product.title}
                  </Link>
                  <button
                    type="button"
                    onClick={() => removeFromCompare(product.id)}
                    className="mt-1 text-xs text-gray-500 hover:text-red-600"
                  >
                    Remove
                  </button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {ROWS.map((row) => {
              const best = items.length > 1 && row.best ? row.best(items) : null;
              return (
                <tr key={row.label}>
                  <th scope="row" className="p-4 text-sm font-medium text-gray-500">
                    {row.label}
                  </th>
                  {items.map((product) => {
                    const isBest = best !== null && row.value(product) === best;
                    return (
                      <td key={product.id} className={`p-4 align-top text-gray-900 ${isBest ? "font-semibold text-green-700" : ""}`}>
                        {row.render(product)}
                        {isBest && <span className="ml-2 rounded bg-green-50 px-1.5 py-0.5 text-xs">Best</span>}
                      </td>
                    );
                  })}
                </tr>
              );
            })}
            <tr>
              <th scope="row" className="p-4">
                <span className="sr-only">Actions</span>
              </th>
              {items.map((product) => (
                <td key={product.id} className="p-4">
                  <AddToCartButton product={product} size="small" />
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
    </>
  );
}
