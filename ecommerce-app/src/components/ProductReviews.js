"use client";

import { useState } from "react";
import Link from "next/link";
import { COMMENT_MAX, validateReview } from "@/lib/reviewRules";
import { toast } from "@/lib/toast";

const STARS = [5, 4, 3, 2, 1];

const byNewest = (a, b) => b.createdAt.localeCompare(a.createdAt);

const SORTERS = {
  helpful: (a, b) => b.helpfulCount - a.helpfulCount || byNewest(a, b),
  newest: byNewest,
  oldest: (a, b) => byNewest(b, a),
  highest: (a, b) => b.rating - a.rating || byNewest(a, b),
  lowest: (a, b) => a.rating - b.rating || byNewest(a, b),
};

const dateFormatter = new Intl.DateTimeFormat("en-US", { dateStyle: "medium" });

// Sends a request to the reviews API. Throws with the server's message on failure.
async function reviewsRequest(productId, method, body, path = "") {
  const res = await fetch(`/api/products/${productId}/reviews${path}`, {
    method,
    headers: body ? { "Content-Type": "application/json" } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  if (res.status === 204) return null;
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw Object.assign(new Error(data.error ?? "Something went wrong."), { fieldErrors: data.errors });
  return data;
}

// initialReviews: rendered by the server; username: the logged-in user, or null
export default function ProductReviews({ productId, initialReviews, username }) {
  const [reviews, setReviews] = useState(initialReviews);
  const [sort, setSort] = useState("helpful");
  const [isEditing, setIsEditing] = useState(false);

  const myReview = username ? reviews.find((r) => r.username === username) : null;
  const sorted = reviews.toSorted(SORTERS[sort]);

  // Returns field errors from the server (if any) so the form can show them
  async function handleSave(values) {
    try {
      const { review } = await reviewsRequest(productId, "PUT", values);
      setReviews((current) => [...current.filter((r) => r.username !== username), review]);
      setIsEditing(false);
      toast(myReview ? "Review updated" : "Thanks for your review!");
    } catch (error) {
      toast(error.message, "error");
      return error.fieldErrors;
    }
  }

  async function handleVote(author) {
    try {
      const { review } = await reviewsRequest(productId, "POST", { author }, "/helpful");
      setReviews((current) => current.map((r) => (r.username === author ? review : r)));
    } catch (error) {
      toast(error.message, "error");
    }
  }

  async function handleDelete() {
    if (!window.confirm("Delete your review?")) return;
    try {
      await reviewsRequest(productId, "DELETE");
      setReviews((current) => current.filter((r) => r.username !== username));
      toast("Review deleted", "info");
    } catch (error) {
      toast(error.message, "error");
    }
  }

  return (
    <section className="mt-16" aria-labelledby="reviews-heading">
      <h2 id="reviews-heading" className="text-2xl font-bold text-gray-900">
        Customer reviews
      </h2>

      <div className="mt-6 grid gap-10 lg:grid-cols-3">
        <div className="lg:sticky lg:top-24 lg:self-start">
          <RatingSummary reviews={reviews} />
        </div>

        <div className="space-y-8 lg:col-span-2">
          {/* The form sits above the list, so this column is never just one line */}
          {!username ? (
            <p className="rounded-xl border border-gray-200 p-4 text-sm text-gray-600">
              <Link
                href={`/login?redirect=/products/${productId}`}
                className="font-medium text-indigo-600 hover:text-indigo-700"
              >
                Log in
              </Link>{" "}
              to write a review.
            </p>
          ) : myReview && !isEditing ? (
            <div className="flex gap-3 text-sm">
              <button
                type="button"
                onClick={() => setIsEditing(true)}
                className="rounded-lg border border-gray-300 px-4 py-2 font-medium text-gray-700 hover:bg-gray-100"
              >
                Edit your review
              </button>
              <button type="button" onClick={handleDelete} className="font-medium text-red-600 hover:text-red-700">
                Delete
              </button>
            </div>
          ) : (
            <ReviewForm
              // A new key resets the form when switching between new and edit
              key={myReview ? `edit-${myReview.updatedAt ?? myReview.createdAt}` : "new"}
              initial={myReview}
              onSave={handleSave}
              onCancel={myReview ? () => setIsEditing(false) : null}
            />
          )}

          {reviews.length === 0 ? (
            <p className="text-gray-600">No reviews yet. Be the first to share your thoughts!</p>
          ) : (
            <>
              <div className="flex items-center justify-between">
                <p className="text-sm text-gray-600">
                  {reviews.length} {reviews.length === 1 ? "review" : "reviews"}
                </p>
                <label className="flex items-center gap-2 text-sm text-gray-600">
                  Sort by
                  <select
                    value={sort}
                    onChange={(e) => setSort(e.target.value)}
                    className="rounded-lg border border-gray-300 px-2 py-1 text-gray-900"
                  >
                    <option value="helpful">Most helpful</option>
                    <option value="newest">Newest</option>
                    <option value="oldest">Oldest</option>
                    <option value="highest">Highest rated</option>
                    <option value="lowest">Lowest rated</option>
                  </select>
                </label>
              </div>
              <ul className="mt-4 divide-y divide-gray-200">
                {sorted.map((review) => (
                  <ReviewItem
                    key={review.username}
                    review={review}
                    isMine={review.username === username}
                    canVote={Boolean(username)}
                    onVote={() => handleVote(review.username)}
                  />
                ))}
              </ul>
            </>
          )}
        </div>
      </div>
    </section>
  );
}

function RatingSummary({ reviews }) {
  const count = reviews.length;
  const average = count ? reviews.reduce((sum, r) => sum + r.rating, 0) / count : 0;

  return (
    <div className="rounded-xl border border-gray-200 p-5">
      <div className="flex items-center gap-3">
        <p className="text-4xl font-bold text-gray-900">{average.toFixed(1)}</p>
        <div>
          <Stars rating={Math.round(average)} />
          <p className="text-sm text-gray-500">
            Based on {count} {count === 1 ? "review" : "reviews"}
          </p>
        </div>
      </div>
      <ul className="mt-4 space-y-1.5">
        {STARS.map((star) => {
          const starCount = reviews.filter((r) => r.rating === star).length;
          const percent = count ? Math.round((starCount / count) * 100) : 0;
          return (
            <li key={star} className="flex items-center gap-2 text-sm">
              <span className="w-8 text-gray-600">{star} ★</span>
              <div className="h-2 flex-1 overflow-hidden rounded-full bg-gray-100">
                <div className="h-full rounded-full bg-amber-400" style={{ width: `${percent}%` }} />
              </div>
              <span className="w-10 text-right text-gray-500">{percent}%</span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function ReviewForm({ initial, onSave, onCancel }) {
  const [rating, setRating] = useState(initial?.rating ?? 0);
  const [comment, setComment] = useState(initial?.comment ?? "");
  const [errors, setErrors] = useState({});
  const [isSaving, setIsSaving] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    const { values, errors: nextErrors } = validateReview({ rating, comment });
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setIsSaving(true);
    const serverErrors = await onSave(values);
    setIsSaving(false);
    if (serverErrors) setErrors(serverErrors);
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4 rounded-xl border border-gray-200 p-5">
      <h3 className="font-semibold text-gray-900">{initial ? "Edit your review" : "Write a review"}</h3>

      <fieldset>
        <legend className="text-sm font-medium text-gray-700">Your rating</legend>
        <div className="mt-1 flex gap-1">
          {[1, 2, 3, 4, 5].map((star) => (
            <label key={star} className="cursor-pointer text-2xl">
              <input
                type="radio"
                name="rating"
                value={star}
                checked={rating === star}
                onChange={() => setRating(star)}
                className="sr-only"
              />
              <span className={star <= rating ? "text-amber-400" : "text-gray-300"} aria-hidden="true">
                ★
              </span>
              <span className="sr-only">
                {star} {star === 1 ? "star" : "stars"}
              </span>
            </label>
          ))}
        </div>
        {errors.rating && <p className="mt-1 text-sm text-red-600">{errors.rating}</p>}
      </fieldset>

      <div>
        <label htmlFor="review-comment" className="block text-sm font-medium text-gray-700">
          Your review
        </label>
        <textarea
          id="review-comment"
          rows={4}
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          maxLength={COMMENT_MAX}
          aria-invalid={Boolean(errors.comment)}
          aria-describedby={errors.comment ? "review-comment-error" : undefined}
          className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-indigo-500 focus:outline-none aria-invalid:border-red-500"
        />
        <div className="flex justify-between text-xs text-gray-500">
          <span id="review-comment-error" className="text-sm text-red-600">
            {errors.comment}
          </span>
          <span>
            {comment.length}/{COMMENT_MAX}
          </span>
        </div>
      </div>

      <div className="flex gap-3">
        <button
          type="submit"
          disabled={isSaving}
          className="rounded-lg bg-indigo-600 px-5 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
        >
          {isSaving ? "Saving..." : initial ? "Update review" : "Submit review"}
        </button>
        {onCancel && (
          <button type="button" onClick={onCancel} className="text-sm font-medium text-gray-600 hover:text-gray-900">
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}

function ReviewItem({ review, isMine, canVote, onVote }) {
  return (
    <li className="py-5">
      <div className="flex items-center justify-between gap-2">
        <Stars rating={review.rating} />
        <p className="text-xs text-gray-500">
          {dateFormatter.format(new Date(review.createdAt))}
          {review.updatedAt && " (edited)"}
        </p>
      </div>
      <p className="mt-2 whitespace-pre-line text-gray-700">{review.comment}</p>
      <p className="mt-2 text-sm font-medium text-gray-900">
        {review.username}
        {isMine && <span className="ml-2 rounded bg-indigo-50 px-1.5 py-0.5 text-xs text-indigo-700">You</span>}
      </p>
      <div className="mt-3 flex items-center gap-3 text-sm text-gray-500">
        {canVote && !isMine && (
          <button
            type="button"
            onClick={onVote}
            aria-pressed={review.votedHelpful}
            className={`rounded-full border px-3 py-1 ${
              review.votedHelpful
                ? "border-indigo-200 bg-indigo-50 text-indigo-700"
                : "border-gray-300 hover:bg-gray-100"
            }`}
          >
            👍 Helpful
          </button>
        )}
        {review.helpfulCount > 0 && (
          <span>
            {review.helpfulCount} {review.helpfulCount === 1 ? "person" : "people"} found this helpful
          </span>
        )}
      </div>
    </li>
  );
}

function Stars({ rating }) {
  return (
    <p className="text-amber-400" aria-label={`${rating} out of 5 stars`}>
      {"★".repeat(rating)}
      <span className="text-gray-300">{"★".repeat(5 - rating)}</span>
    </p>
  );
}
