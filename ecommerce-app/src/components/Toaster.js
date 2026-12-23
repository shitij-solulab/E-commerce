"use client";

import { useToastStore } from "@/lib/toast";

const STYLES = {
  success: "bg-gray-900 text-white dark:text-gray-50",
  info: "bg-white text-gray-900 ring-1 ring-gray-200",
  error: "bg-red-600 text-white",
};

const ICONS = { success: "✓", info: "i", error: "!" };

export default function Toaster() {
  const toasts = useToastStore((state) => state.toasts);
  const dismiss = useToastStore((state) => state.dismiss);

  return (
    // aria-live: screen readers announce new toasts without moving focus
    <div
      aria-live="polite"
      className="pointer-events-none fixed inset-x-0 bottom-20 z-50 flex flex-col items-center gap-2 px-4 sm:items-end sm:pr-6"
    >
      {toasts.map((t) => (
        <div
          key={t.id}
          role={t.type === "error" ? "alert" : "status"}
          className={`pointer-events-auto flex w-full max-w-sm items-center gap-3 rounded-lg px-4 py-3 text-sm shadow-lg ${STYLES[t.type]}`}
        >
          <span aria-hidden="true" className="font-bold">
            {ICONS[t.type]}
          </span>
          <p className="flex-1">{t.message}</p>
          <button
            type="button"
            onClick={() => dismiss(t.id)}
            aria-label="Dismiss notification"
            className="opacity-70 hover:opacity-100"
          >
            ✕
          </button>
        </div>
      ))}
    </div>
  );
}
