import { Suspense } from "react";
import Image from "next/image";
import { deleteProductAction } from "@/app/actions";
import ActionButton from "@/components/ActionButton";
import ProductForm from "@/components/ProductForm";
import { formatDateTime, formatPrice } from "@/lib/format";
import { requireAdmin } from "@/lib/session";
import { storeApi } from "@/lib/store";

export const metadata = { title: "Products" };

export default function ProductsPage() {
  return (
    <>
      <h1 className="text-3xl font-bold">Products</h1>
      <p className="mt-1 text-sm text-gray-500">
        Products you add appear in the store right away, next to the Fake Store catalog.
      </p>
      <Suspense fallback={<div className="mt-8 h-96 animate-pulse rounded-xl bg-gray-200" />}>
        <Products />
      </Suspense>
    </>
  );
}

async function Products() {
  await requireAdmin();
  const { products, categories } = await storeApi("/products");

  return (
    <div className="mt-8 grid items-start gap-8 xl:grid-cols-5">
      <div className="xl:col-span-2">
        <ProductForm categories={categories} />
      </div>

      <section aria-labelledby="added-heading" className="xl:col-span-3">
        <h2 id="added-heading" className="text-lg font-semibold">
          Your products ({products.length})
        </h2>
        {products.length === 0 ? (
          <p className="mt-4 rounded-xl border border-gray-200 bg-white p-10 text-center text-gray-600">
            You haven&apos;t added any products yet.
          </p>
        ) : (
          <ul className="mt-4 divide-y divide-gray-100 rounded-xl border border-gray-200 bg-white">
            {products.map((product) => (
              <li key={product.id} className="flex items-center gap-4 p-4">
                <div className="relative h-16 w-16 shrink-0">
                  {/* The image is served by the store app; unoptimized loads it from there directly */}
                  <Image
                    src={new URL(product.image, process.env.STORE_URL).href}
                    alt=""
                    fill
                    unoptimized
                    className="object-contain"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <a
                    href={new URL(`/products/${product.id}`, process.env.STORE_URL).href}
                    target="_blank"
                    rel="noreferrer"
                    className="line-clamp-1 font-medium text-indigo-600 hover:text-indigo-700"
                  >
                    {product.title}
                  </a>
                  <p className="mt-0.5 text-sm text-gray-500">
                    <span className="capitalize">{product.category}</span> · {formatPrice(product.price)} · added{" "}
                    {formatDateTime(product.createdAt)}
                  </p>
                </div>
                <ActionButton
                  action={deleteProductAction.bind(null, product.id)}
                  danger
                  confirmMessage={`Delete “${product.title}” from the store?`}
                >
                  Delete
                </ActionButton>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
