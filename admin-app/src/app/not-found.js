import Link from "next/link";

export default function NotFound() {
  return (
    <div className="py-24 text-center">
      <h1 className="text-4xl font-bold">404</h1>
      <p className="mt-4 text-gray-600">This page doesn&apos;t exist.</p>
      <Link href="/" className="mt-8 inline-block font-medium text-indigo-600 hover:text-indigo-700">
        Back to orders
      </Link>
    </div>
  );
}
