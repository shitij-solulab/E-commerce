import { Suspense } from "react";
import OrdersView from "@/components/OrdersView";
import { getOrdersByUser } from "@/lib/orders";
import { requireSession } from "@/lib/session";

export const metadata = {
  title: "My Orders",
};

export default function OrdersPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold text-gray-900">My Orders</h1>
      <Suspense fallback={<div className="mt-8 h-64 animate-pulse rounded-xl bg-gray-100" />}>
        <ProtectedOrders />
      </Suspense>
    </div>
  );
}

async function ProtectedOrders() {
  const session = await requireSession("/orders");
  const orders = await getOrdersByUser(session.userId);
  return <OrdersView orders={orders} />;
}
