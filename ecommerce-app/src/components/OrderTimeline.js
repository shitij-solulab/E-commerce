import { formatDateTime } from "@/lib/dates";
import { ORDER_STATUS, STATUS_LABELS, STATUS_STEPS } from "@/lib/orderStatus";

// Server Component. Shows Placed → Shipped → Delivered, marking the steps reached
// so far with their dates. A cancelled order ends at "Cancelled".
export default function OrderTimeline({ history }) {
  const reachedAt = Object.fromEntries(history.map((entry) => [entry.status, entry.at]));
  const isCancelled = Boolean(reachedAt[ORDER_STATUS.CANCELLED]);

  // A cancelled order only shows the steps it actually reached, then "Cancelled"
  const steps = isCancelled
    ? [...STATUS_STEPS.filter((step) => reachedAt[step]), ORDER_STATUS.CANCELLED]
    : STATUS_STEPS;

  return (
    <ol className="flex flex-col gap-4 sm:flex-row sm:gap-0" aria-label="Order progress">
      {steps.map((step, index) => {
        const at = reachedAt[step];
        const isDone = Boolean(at);
        const dotColor = !isDone
          ? "border-gray-300 bg-white"
          : step === ORDER_STATUS.CANCELLED
            ? "border-red-500 bg-red-500"
            : "border-indigo-600 bg-indigo-600";

        return (
          <li key={step} className="flex flex-1 items-start gap-3 sm:flex-col sm:items-center sm:text-center">
            <div className="flex items-center sm:w-full">
              {/* Line to the previous step (desktop only) */}
              <span
                className={`hidden h-0.5 flex-1 sm:block ${index === 0 ? "invisible" : isDone ? "bg-indigo-600" : "bg-gray-200"}`}
              />
              <span
                className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 text-xs text-white ${dotColor}`}
                aria-hidden="true"
              >
                {isDone && (step === ORDER_STATUS.CANCELLED ? "✕" : "✓")}
              </span>
              <span
                className={`hidden h-0.5 flex-1 sm:block ${index === steps.length - 1 ? "invisible" : reachedAt[steps[index + 1]] ? "bg-indigo-600" : "bg-gray-200"}`}
              />
            </div>
            <div className="sm:mt-2">
              <p className={`text-sm font-medium ${isDone ? "text-gray-900" : "text-gray-400"}`}>
                {STATUS_LABELS[step]}
                <span className="sr-only">{isDone ? " (done)" : " (pending)"}</span>
              </p>
              <p className="text-xs text-gray-500">{at ? formatDateTime(at) : "Pending"}</p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
