import Image from "next/image";
import Link from "next/link";
import OrderStatusBadge from "@/components/OrderStatusBadge";
import { formatDateTime } from "@/lib/dates";
import Price from "@/components/Price";

const MAX_THUMBNAILS = 4;

export default function OrdersView({ orders }) {
  if (orders.length === 0) {
    return (
      <div className="mt-8 rounded-xl border border-gray-200 p-10 text-center">
        <p className="text-gray-600">You haven&apos;t placed any orders yet.</p>
        <Link
          href="/products"
          className="mt-6 inline-block rounded-lg bg-indigo-600 px-6 py-3 text-sm font-semibold text-white hover:bg-indigo-700"
        >
          Start shopping
        </Link>
      </div>
    );
  }

  return (
    <ul className="mt-8 space-y-4">
      {orders.map((order) => (
        <li key={order.id}>
          <Link
            href={`/orders/${order.id}`}
            className="block rounded-xl border border-gray-200 p-5 transition hover:border-indigo-300 hover:shadow-sm"
          >
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <p className="flex items-center gap-2 font-semibold text-gray-900">
                  Order #{order.id} <OrderStatusBadge status={order.status} />
                </p>
                <p className="mt-1 text-sm text-gray-500">{formatDateTime(order.createdAt)}</p>
              </div>
              <div className="text-right">
                <p className="font-bold text-gray-900"><Price amount={order.total} /></p>
                <p className="text-sm text-gray-500">
                  {order.itemCount} {order.itemCount === 1 ? "item" : "items"}
                </p>
              </div>
            </div>
            <div className="mt-4 flex items-center gap-3">
              {order.items.slice(0, MAX_THUMBNAILS).map((item) => (
                <div key={item.id} className="relative h-12 w-12 shrink-0">
                  <Image src={item.image} alt="" fill sizes="48px" className="object-contain" />
                </div>
              ))}
              {order.items.length > MAX_THUMBNAILS && (
                <span className="text-sm text-gray-500">+{order.items.length - MAX_THUMBNAILS} more</span>
              )}
              <span className="ml-auto text-sm font-medium text-indigo-600">View details &rarr;</span>
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}
