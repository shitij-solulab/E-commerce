import { Suspense } from "react";
import { deleteReviewAction } from "@/app/actions";
import ActionButton from "@/components/ActionButton";
import { formatDateTime } from "@/lib/format";
import { getProductTitles } from "@/lib/products";
import { requireAdmin } from "@/lib/session";
import { storeApi } from "@/lib/store";

export const metadata = { title: "Reviews" };

export default function ReviewsPage() {
  return (
    <>
      <h1 className="text-3xl font-bold">Reviews</h1>
      <p className="mt-1 text-sm text-gray-500">Delete spam or abusive reviews.</p>
      <Suspense fallback={<div className="mt-8 h-64 animate-pulse rounded-xl bg-gray-200" />}>
        <Reviews />
      </Suspense>
    </>
  );
}

async function Reviews() {
  await requireAdmin();
  const [{ reviews }, titles] = await Promise.all([storeApi("/reviews"), getProductTitles()]);

  if (reviews.length === 0) {
    return <p className="mt-8 rounded-xl border border-gray-200 bg-white p-10 text-center text-gray-600">No reviews yet.</p>;
  }

  return (
    <div className="mt-8 overflow-x-auto rounded-xl border border-gray-200 bg-white">
      <table className="w-full min-w-[48rem] text-left text-sm">
        <caption className="sr-only">All reviews</caption>
        <thead className="bg-gray-50 text-gray-500">
          <tr>
            {["Product", "User", "Rating", "Comment", "Helpful", "Date"].map((heading) => (
              <th key={heading} scope="col" className="px-4 py-3 font-medium">
                {heading}
              </th>
            ))}
            <th scope="col" className="px-4 py-3">
              <span className="sr-only">Actions</span>
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100">
          {reviews.map((review) => (
            <tr key={`${review.productId}-${review.username}`}>
              <td className="max-w-[12rem] px-4 py-3">
                <span className="line-clamp-2">{titles.get(review.productId) ?? `Product ${review.productId}`}</span>
              </td>
              <td className="px-4 py-3 text-gray-700">{review.username}</td>
              <td className="px-4 py-3 text-gray-700">{review.rating} ★</td>
              <td className="max-w-xs px-4 py-3 text-gray-700">
                <span className="line-clamp-2">{review.comment}</span>
              </td>
              <td className="px-4 py-3 text-gray-700">{review.helpfulCount}</td>
              <td className="px-4 py-3 text-gray-700">{formatDateTime(review.createdAt)}</td>
              <td className="px-4 py-3">
                <ActionButton
                  action={deleteReviewAction.bind(null, review.productId, review.username)}
                  danger
                  confirmMessage={`Delete ${review.username}'s review?`}
                >
                  Delete
                </ActionButton>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
