import { Suspense } from "react";
import WishlistView from "@/components/WishlistView";
import { requireSession } from "@/lib/session";

export const metadata = {
  title: "Wishlist",
};

export default function WishlistPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold text-gray-900">Your Wishlist</h1>
      <Suspense fallback={<div className="mt-8 h-64 animate-pulse rounded-xl bg-gray-100" />}>
        <ProtectedWishlist />
      </Suspense>
    </div>
  );
}

async function ProtectedWishlist() {
  await requireSession("/wishlist");
  return <WishlistView />;
}
