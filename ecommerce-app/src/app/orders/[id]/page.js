import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import CancelOrderButton from "@/components/CancelOrderButton";
import OrderStatusBadge from "@/components/OrderStatusBadge";
import OrderTimeline from "@/components/OrderTimeline";
import { parseId } from "@/lib/api";
import { formatDateTime } from "@/lib/dates";
import Price from "@/components/Price";
import { getOrder } from "@/lib/orders";
import { ORDER_STATUS } from "@/lib/orderStatus";
import { requireSession } from "@/lib/session";

export const metadata = {
  title: "Order details",
};

export default function OrderDetailsPage({ params }) {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <Link href="/orders" className="text-sm font-medium text-indigo-600 hover:text-indigo-700">
        &larr; Back to my orders
      </Link>
      <Suspense fallback={<div className="mt-6 h-96 animate-pulse rounded-xl bg-gray-100" />}>
        <OrderDetails params={params} />
      </Suspense>
    </div>
  );
}

async function OrderDetails({ params }) {
  const { id } = await params;
  const session = await requireSession(`/orders/${id}`);
  const orderId = parseId(id);
  const order = orderId && (await getOrder(session.userId, orderId));

  // Also covers other users' orders, so their ids aren't revealed
  if (!order) notFound();

  const { shipping } = order;

  return (
    <>
      <div className="mt-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="flex items-center gap-3 text-3xl font-bold text-gray-900">
            Order #{order.id} <OrderStatusBadge status={order.status} />
          </h1>
          <p className="mt-1 text-sm text-gray-500">Placed on {formatDateTime(order.createdAt)}</p>
        </div>
        {order.status === ORDER_STATUS.PLACED && <CancelOrderButton orderId={order.id} />}
      </div>

      <section className="mt-8 rounded-xl border border-gray-200 p-6" aria-labelledby="tracking-heading">
        <h2 id="tracking-heading" className="sr-only">
          Order tracking
        </h2>
        <OrderTimeline history={order.history} />
      </section>

      <div className="mt-8 grid gap-8 lg:grid-cols-3">
        <section className="rounded-xl border border-gray-200 lg:col-span-2" aria-labelledby="items-heading">
          <h2 id="items-heading" className="border-b border-gray-200 px-5 py-3 font-semibold text-gray-900">
            Items ({order.itemCount})
          </h2>
          <ul className="divide-y divide-gray-100 px-5">
            {order.items.map((item) => (
              <li key={item.id} className="flex items-center gap-4 py-4">
                <div className="relative h-16 w-16 shrink-0">
                  <Image src={item.image} alt="" fill sizes="64px" className="object-contain" />
                </div>
                <div className="flex-1">
                  <Link href={`/products/${item.id}`} className="line-clamp-2 text-sm text-gray-900 hover:text-indigo-600">
                    {item.title}
                  </Link>
                  <p className="mt-1 text-sm text-gray-500">
                    <Price amount={item.price} /> × {item.quantity}
                  </p>
                </div>
                <p className="text-sm font-medium"><Price amount={item.price * item.quantity} /></p>
              </li>
            ))}
          </ul>
        </section>

        <div className="space-y-6">
          <section className="rounded-xl border border-gray-200 bg-gray-50 p-5" aria-labelledby="payment-heading">
            <h2 id="payment-heading" className="font-semibold text-gray-900">
              Payment summary
            </h2>
            <dl className="mt-3 space-y-2 text-sm">
              <div className="flex justify-between text-gray-600">
                <dt>Subtotal</dt>
                <dd><Price amount={order.subtotal ?? order.total} /></dd>
              </div>
              {order.discount > 0 && (
                <div className="flex justify-between text-green-700">
                  <dt>Discount ({order.couponCode})</dt>
                  <dd>−<Price amount={order.discount} /></dd>
                </div>
              )}
              <div className="flex justify-between border-t border-gray-200 pt-2 text-base font-bold text-gray-900">
                <dt>Total</dt>
                <dd><Price amount={order.total} /></dd>
              </div>
            </dl>
          </section>

          {shipping && (
            <section className="rounded-xl border border-gray-200 p-5" aria-labelledby="shipping-heading">
              <h2 id="shipping-heading" className="font-semibold text-gray-900">
                Shipping to
              </h2>
              <address className="mt-3 text-sm not-italic leading-relaxed text-gray-700">
                {shipping.fullName}
                <br />
                {shipping.street}
                <br />
                {shipping.city} {shipping.zipcode}
                <br />
                {shipping.phone}
                <br />
                {shipping.email}
              </address>
            </section>
          )}
        </div>
      </div>
    </>
  );
}
