import { create } from "zustand";

const DURATION_MS = 3000;
const MAX_VISIBLE = 3;

let nextId = 0;

// Not persisted: toasts only live for a few seconds
export const useToastStore = create((set) => ({
  toasts: [],
  dismiss: (id) => set((state) => ({ toasts: state.toasts.filter((t) => t.id !== id) })),
}));

// Call from any client code: toast("Added to cart") or toast("Removed", "info")
// type: "success" | "info" | "error"
export function toast(message, type = "success") {
  const id = ++nextId;
  useToastStore.setState((state) => ({
    toasts: [...state.toasts.slice(-(MAX_VISIBLE - 1)), { id, message, type }],
  }));
  setTimeout(() => useToastStore.getState().dismiss(id), DURATION_MS);
}
