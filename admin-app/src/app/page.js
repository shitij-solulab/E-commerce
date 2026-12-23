import { Suspense } from "react";
import { updateOrderStatusAction } from "@/app/actions";
import ActionButton from "@/components/ActionButton";
import StatusBadge from "@/components/StatusBadge";
import { formatDateTime, formatPrice } from "@/lib/format";
import { NEXT_STATUSES, ORDER_STATUS, STATUS_LABELS } from "@/lib/orderStatus";
import { requireAdmin } from "@/lib/session";
import { storeApi } from "@/lib/store";

export const metadata = { title: "Orders" };

export default function OrdersPage() {
  return (
    <>
      <h1 className="text-3xl font-bold">Orders</h1>
      <Suspense fallback={<div className="mt-8 h-96 animate-pulse rounded-xl bg-gray-200" />}>
        <Orders />
      </Suspense>
    </>
  );
}

async function Orders() {
  await requireAdmin();
  const { orders } = await storeApi("/orders");

  const revenue = orders
    .filter((order) => order.status !== ORDER_STATUS.CANCELLED)
    .reduce((sum, order) => sum + order.total, 0);

  return (
    <>
      <dl className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
        <Stat label="Total orders" value={orders.length} />
        <Stat label="Revenue" value={formatPrice(revenue)} />
        {Object.values(ORDER_STATUS).map((status) => (
          <Stat key={status} label={STATUS_LABELS[status]} value={orders.filter((o) => o.status === status).length} />
        ))}
      </dl>

      {orders.length === 0 ? (
        <p className="mt-8 rounded-xl border border-gray-200 bg-white p-10 text-center text-gray-600">No orders yet.</p>
      ) : (
        <div className="mt-8 overflow-x-auto rounded-xl border border-gray-200 bg-white">
          <table className="w-full min-w-[48rem] text-left text-sm">
            <caption className="sr-only">All orders</caption>
            <thead className="bg-gray-50 text-gray-500">
              <tr>
                {["Order", "Customer", "Date", "Items", "Total", "Status", "Update"].map((heading) => (
                  <th key={heading} scope="col" className="px-4 py-3 font-medium">
                    {heading}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {orders.map((order) => (
                <tr key={order.id}>
                  <td className="px-4 py-3 font-medium">#{order.id}</td>
                  <td className="px-4 py-3 text-gray-700">
                    {order.shipping?.fullName ?? `User ${order.userId}`}
                    {order.shipping?.email && <span className="block text-xs text-gray-500">{order.shipping.email}</span>}
                  </td>
                  <td className="px-4 py-3 text-gray-700">{formatDateTime(order.createdAt)}</td>
                  <td className="px-4 py-3 text-gray-700">{order.itemCount}</td>
                  <td className="px-4 py-3 font-medium">{formatPrice(order.total)}</td>
                  <td className="px-4 py-3">
                    <StatusBadge status={order.status} />
                  </td>
                  <td className="px-4 py-3">
                    <StatusButtons order={order} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <p className="mt-4 text-sm text-gray-500">Customers get a notification in the store when you change a status.</p>
    </>
  );
}

function StatusButtons({ order }) {
  const next = NEXT_STATUSES[order.status] ?? [];
  if (next.length === 0) return <span className="text-gray-400">—</span>;

  return (
    <div className="flex gap-2">
      {next.map((status) => (
        <ActionButton
          key={status}
          action={updateOrderStatusAction.bind(null, order.id, status)}
          danger={status === ORDER_STATUS.CANCELLED}
          confirmMessage={status === ORDER_STATUS.CANCELLED ? `Cancel order #${order.id}?` : undefined}
        >
          Mark {STATUS_LABELS[status].toLowerCase()}
        </ActionButton>
      ))}
    </div>
  );
}

function Stat({ label, value }) {
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-4">
      <dt className="text-xs uppercase tracking-wide text-gray-500">{label}</dt>
      <dd className="mt-1 text-xl font-bold">{value}</dd>
    </div>
  );
}
