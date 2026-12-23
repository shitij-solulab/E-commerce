"use client";

// Shown when a page fails to render, e.g. when the product API is down.
export default function Error({ retry }) {
  return (
    <div className="mx-auto flex max-w-7xl flex-col items-center px-4 py-24 text-center">
      <h1 className="text-3xl font-bold text-gray-900">Something went wrong</h1>
      <p className="mt-4 text-gray-600">We couldn&apos;t load this page. Please try again.</p>
      <button
        type="button"
        onClick={() => retry()}
        className="mt-8 rounded-lg bg-indigo-600 px-6 py-3 text-sm font-semibold text-white hover:bg-indigo-700"
      >
        Try again
      </button>
    </div>
  );
}
