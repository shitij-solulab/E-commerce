"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "@/lib/toast";

export default function CancelOrderButton({ orderId }) {
  const router = useRouter();
  const [isCancelling, setIsCancelling] = useState(false);

  async function handleCancel() {
    if (!window.confirm(`Cancel order #${orderId}?`)) return;
    setIsCancelling(true);
    try {
      const res = await fetch(`/api/orders/${orderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "cancelled" }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error ?? "Couldn't cancel the order.");
      toast(`Order #${orderId} cancelled`, "info");
      router.refresh(); // re-render the page on the server with the new status
    } catch (error) {
      toast(error.message, "error");
    } finally {
      setIsCancelling(false);
    }
  }

  return (
    <button
      type="button"
      onClick={handleCancel}
      disabled={isCancelling}
      className="rounded-lg border border-red-200 px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50 disabled:opacity-60"
    >
      {isCancelling ? "Cancelling..." : "Cancel order"}
    </button>
  );
}
