"use client";

// Shown when a page can't load, most often because the store app isn't running
export default function Error({ error, retry }) {
  return (
    <div className="mx-auto max-w-lg rounded-xl border border-red-200 bg-white p-8 text-center">
      <h1 className="text-xl font-bold">Something went wrong</h1>
      <p className="mt-2 text-sm text-gray-600">{error.message}</p>
      <button
        type="button"
        onClick={retry}
        className="mt-6 rounded-lg bg-indigo-600 px-5 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
      >
        Try again
      </button>
    </div>
  );
}
