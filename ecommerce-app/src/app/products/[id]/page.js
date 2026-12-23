import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import AddToCartButton from "@/components/AddToCartButton";
import ProductCard from "@/components/ProductCard";
import ProductImage from "@/components/ProductImage";
import ProductQuestions from "@/components/ProductQuestions";
import ProductReviews from "@/components/ProductReviews";
import TrackRecentlyViewed from "@/components/TrackRecentlyViewed";
import WishlistButton from "@/components/WishlistButton";
import Price from "@/components/Price";
import { getProduct, getProducts, getRelatedProducts } from "@/lib/products";
import { getQuestions } from "@/lib/questions";
import { getReviews } from "@/lib/reviews";
import { getSession } from "@/lib/session";

// Build a page for every product ahead of time
export async function generateStaticParams() {
  const products = await getProducts();
  return products.map((product) => ({ id: String(product.id) }));
}

export async function generateMetadata({ params }) {
  const { id } = await params;
  const product = await getProduct(id);
  if (!product) return { title: "Product not found" };

  // The social preview image comes from opengraph-image.js in this folder
  const description = product.description.slice(0, 160);
  return {
    title: product.title,
    description,
    openGraph: { title: product.title, description, type: "website" },
  };
}

// The page shows right away; the product details load inside <Suspense>.
export default function ProductDetailPage({ params }) {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <Link href="/products" className="text-sm font-medium text-indigo-600 hover:text-indigo-700">
        &larr; Back to products
      </Link>

      <Suspense fallback={<ProductDetailsSkeleton />}>
        <ProductDetails params={params} />
      </Suspense>
    </div>
  );
}

async function ProductDetails({ params }) {
  const { id } = await params;
  const product = await getProduct(id);

  if (!product) notFound();

  return (
    <>
      <TrackRecentlyViewed product={product} />
      <div className="mt-6 grid gap-10 md:grid-cols-2">
        <ProductImage src={product.image} alt={product.title} />

        <div>
          <p className="text-sm uppercase tracking-wide text-gray-500">{product.category}</p>
          <h1 className="mt-2 text-2xl font-bold text-gray-900 sm:text-3xl">{product.title}</h1>
          <p className="mt-3 text-sm text-gray-600">
            ★ {product.rating.rate} ({product.rating.count} reviews)
          </p>
          <p className="mt-6 text-3xl font-bold text-indigo-600"><Price amount={product.price} /></p>
          <p className="mt-6 leading-relaxed text-gray-700">{product.description}</p>
          <div className="flex items-end gap-3">
            <AddToCartButton product={product} />
            <WishlistButton product={product} className="p-3" />
          </div>
        </div>
      </div>

      {/* Reads the login cookie, so it streams in after the static product page */}
      <Suspense fallback={<div className="mt-16 h-64 animate-pulse rounded-xl bg-gray-100" />}>
        <ReviewsSection productId={product.id} />
      </Suspense>

      <Suspense fallback={<div className="mt-16 h-48 animate-pulse rounded-xl bg-gray-100" />}>
        <QuestionsSection productId={product.id} />
      </Suspense>

      {/* Loads separately, so the product shows without waiting for it */}
      <Suspense fallback={<div className="mt-16 h-80 animate-pulse rounded-xl bg-gray-100" />}>
        <RelatedProducts product={product} />
      </Suspense>
    </>
  );
}

async function ReviewsSection({ productId }) {
  const session = await getSession();
  const reviews = await getReviews(productId, session?.username);
  return (
    <ProductReviews productId={productId} initialReviews={reviews} username={session?.username ?? null} />
  );
}

async function QuestionsSection({ productId }) {
  const [session, questions] = await Promise.all([getSession(), getQuestions(productId)]);
  return (
    <ProductQuestions productId={productId} initialQuestions={questions} username={session?.username ?? null} />
  );
}

async function RelatedProducts({ product }) {
  const related = await getRelatedProducts(product);
  if (related.length === 0) return null;

  return (
    <section className="mt-16" aria-labelledby="related-heading">
      <h2 id="related-heading" className="text-2xl font-bold text-gray-900">
        You may also like
      </h2>
      <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {related.map((item) => (
          <ProductCard key={item.id} product={item} />
        ))}
      </div>
    </section>
  );
}

// Grey placeholder boxes shown while the product loads
function ProductDetailsSkeleton() {
  return (
    <div className="mt-6 grid animate-pulse gap-10 md:grid-cols-2">
      <div className="h-80 rounded-xl bg-gray-100 md:h-[28rem]" />
      <div className="space-y-4">
        <div className="h-4 w-24 rounded bg-gray-100" />
        <div className="h-8 w-3/4 rounded bg-gray-100" />
        <div className="h-8 w-32 rounded bg-gray-100" />
        <div className="h-24 rounded bg-gray-100" />
      </div>
    </div>
  );
}
