"use client";

import { useActionState } from "react";

// A button that runs a Server Action and shows its error, if any.
// action: a Server Action already bound to its arguments, returning { error } or {}.
export default function ActionButton({ action, children, confirmMessage, danger = false }) {
  const [state, formAction, isPending] = useActionState(action, {});

  return (
    <form
      action={formAction}
      onSubmit={(event) => {
        if (confirmMessage && !window.confirm(confirmMessage)) event.preventDefault();
      }}
    >
      <button
        type="submit"
        disabled={isPending}
        className={`rounded-md border px-2.5 py-1 text-xs font-medium disabled:opacity-60 ${
          danger ? "border-red-200 text-red-600 hover:bg-red-50" : "border-gray-300 text-gray-700 hover:bg-gray-100"
        }`}
      >
        {isPending ? "Saving..." : children}
      </button>
      {state.error && (
        <p role="alert" className="mt-1 text-xs text-red-600">
          {state.error}
        </p>
      )}
    </form>
  );
}
