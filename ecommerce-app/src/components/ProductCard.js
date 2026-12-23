import Image from "next/image";
import Link from "next/link";
import AddToCartButton from "@/components/AddToCartButton";
import CompareButton from "@/components/CompareButton";
import WishlistButton from "@/components/WishlistButton";
import Price from "@/components/Price";

// Server Component; the two buttons are small client components inside it.
// Buttons can't go inside the <Link>, so only the image and title are links.
export default function ProductCard({ product }) {
  const href = `/products/${product.id}`;

  return (
    <article className="relative flex flex-col rounded-xl border border-gray-200 bg-white p-4 transition hover:shadow-lg">
      <WishlistButton product={product} className="absolute right-3 top-3 z-10" />

      <Link href={href} className="relative block h-48 w-full" tabIndex={-1} aria-hidden="true">
        <Image
          src={product.image}
          alt=""
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
          className="object-contain"
        />
      </Link>

      <p className="mt-4 text-xs uppercase tracking-wide text-gray-500">{product.category}</p>
      <h2 className="mt-1 line-clamp-2 flex-1 font-medium text-gray-900">
        <Link href={href} className="hover:text-indigo-600">
          {product.title}
        </Link>
      </h2>

      <div className="mt-3 flex items-center justify-between text-sm">
        <p className="text-lg font-bold text-indigo-600"><Price amount={product.price} /></p>
        <p className="text-gray-500">★ {product.rating.rate}</p>
      </div>

      <div className="mt-4 space-y-2 text-center">
        <AddToCartButton product={product} size="small" />
        <CompareButton product={product} />
      </div>
    </article>
  );
}
