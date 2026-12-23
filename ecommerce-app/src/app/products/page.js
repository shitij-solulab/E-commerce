import { Suspense } from "react";
import Link from "next/link";
import ProductCard from "@/components/ProductCard";
import Pagination from "@/components/Pagination";
import ProductFilters from "@/components/ProductFilters";
import { PRODUCTS_PER_PAGE, SORT_OPTIONS } from "@/config/site";
import { getCategories, searchProducts } from "@/lib/products";
import { buildProductsUrl, parseFilters } from "@/lib/productFilters";

export const metadata = {
  title: "Products",
};

// The heading renders instantly; the filtered list depends on the URL
// (?category=&q=&sort=&min=&max=&page=), so it loads inside <Suspense>.
export default function ProductsPage({ searchParams }) {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold text-gray-900">Products</h1>

      <Suspense fallback={<ProductGridSkeleton />}>
        <ProductResults searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function ProductResults({ searchParams }) {
  const categories = await getCategories();
  const filters = parseFilters(await searchParams, {
    categories,
    sortValues: SORT_OPTIONS.map((option) => option.value),
  });
  const products = await searchProducts(filters);

  // A page number past the end (e.g. ?page=99) shows the last page
  const totalPages = Math.max(1, Math.ceil(products.length / PRODUCTS_PER_PAGE));
  const page = Math.min(filters.page, totalPages);
  const start = (page - 1) * PRODUCTS_PER_PAGE;
  const pageProducts = products.slice(start, start + PRODUCTS_PER_PAGE);

  return (
    <>
      <ProductFilters categories={categories} filters={filters} />

      {products.length === 0 ? (
        <div className="mt-8 rounded-xl border border-gray-200 p-10 text-center">
          <p className="text-gray-600">No products match your search.</p>
          <Link href="/products" className="mt-4 inline-block font-medium text-indigo-600 hover:text-indigo-700">
            Clear all filters
          </Link>
        </div>
      ) : (
        <>
          <p className="mt-6 text-sm text-gray-600" aria-live="polite">
            Showing {start + 1}–{start + pageProducts.length} of {products.length}{" "}
            {products.length === 1 ? "product" : "products"}
          </p>
          <div className="mt-4 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {pageProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
          <Pagination
            page={page}
            totalPages={totalPages}
            hrefFor={(n) => buildProductsUrl(filters, { page: n })}
          />
        </>
      )}
    </>
  );
}

function ProductGridSkeleton() {
  return (
    <div className="mt-6 animate-pulse">
      <div className="h-11 max-w-md rounded-lg bg-gray-100" />
      <div className="mt-4 flex gap-2">
        {Array.from({ length: 5 }, (_, i) => (
          <div key={i} className="h-8 w-24 rounded-full bg-gray-100" />
        ))}
      </div>
      <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 8 }, (_, i) => (
          <div key={i} className="h-80 rounded-xl bg-gray-100" />
        ))}
      </div>
    </div>
  );
}
