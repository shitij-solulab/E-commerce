import "server-only";
import { readCollection, updateDb } from "@/lib/db";

// Stored review: { productId, username, rating, comment, createdAt, updatedAt, helpfulBy: [usernames] }
// Each user has at most one review per product.

const isMatch = (productId, username) => (review) =>
  review.productId === productId && review.username === username;

// What the browser gets: a vote count instead of the voters' names
function toPublic(review, viewer) {
  const { helpfulBy = [], ...rest } = review;
  return { ...rest, helpfulCount: helpfulBy.length, votedHelpful: Boolean(viewer) && helpfulBy.includes(viewer) };
}

// viewer: the logged-in username (or null), used to mark the reviews they voted for
export async function getReviews(productId, viewer = null) {
  const reviews = await readCollection("reviews");
  return reviews.filter((review) => review.productId === productId).map((review) => toPublic(review, viewer));
}

// Every review, newest first, with the vote count (admin only)
export async function getAllReviews() {
  const reviews = await readCollection("reviews");
  return reviews.map((review) => toPublic(review, null)).toReversed();
}

// Creates the user's review, or updates it if they already wrote one
export function saveReview(productId, username, { rating, comment }) {
  return updateDb((db) => {
    const now = new Date().toISOString();
    const existing = db.reviews.find(isMatch(productId, username));

    if (existing) {
      Object.assign(existing, { rating, comment, updatedAt: now });
      return { review: toPublic(existing, username), created: false };
    }

    const review = { productId, username, rating, comment, createdAt: now, updatedAt: null, helpfulBy: [] };
    db.reviews.push(review);
    return { review: toPublic(review, username), created: true };
  });
}

// Returns false if the user had no review for this product
export function deleteReview(productId, username) {
  return updateDb((db) => {
    const before = db.reviews.length;
    db.reviews = db.reviews.filter((review) => !isMatch(productId, username)(review));
    return db.reviews.length < before;
  });
}

// Adds the voter's "helpful" vote to author's review, or removes it if already there.
// Returns { review } or { error, status }.
export function toggleHelpful(productId, author, voter) {
  return updateDb((db) => {
    const review = db.reviews.find(isMatch(productId, author));
    if (!review) return { error: "Review not found.", status: 404 };
    if (author === voter) return { error: "You can't vote for your own review.", status: 400 };

    const votes = review.helpfulBy ?? [];
    review.helpfulBy = votes.includes(voter) ? votes.filter((name) => name !== voter) : [...votes, voter];
    return { review: toPublic(review, voter) };
  });
}
