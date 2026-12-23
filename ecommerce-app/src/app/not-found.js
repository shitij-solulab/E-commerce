import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-7xl flex-col items-center px-4 py-24 text-center">
      <h1 className="text-4xl font-bold text-gray-900">404</h1>
      <p className="mt-4 text-gray-600">Sorry, we couldn&apos;t find that page.</p>
      <Link href="/" className="mt-8 font-medium text-indigo-600 hover:text-indigo-700">
        Go back home
      </Link>
    </div>
  );
}
