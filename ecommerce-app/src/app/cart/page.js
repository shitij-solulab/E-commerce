import { Suspense } from "react";
import CartView from "@/components/CartView";
import { requireSession } from "@/lib/session";

export const metadata = {
  title: "Cart",
};

export default function CartPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold text-gray-900">Your Cart</h1>
      <Suspense fallback={<div className="mt-8 h-64 animate-pulse rounded-xl bg-gray-100" />}>
        <ProtectedCart />
      </Suspense>
    </div>
  );
}

// Checks the session on the server, not only in proxy.js
async function ProtectedCart() {
  await requireSession("/cart");
  return <CartView />;
}
