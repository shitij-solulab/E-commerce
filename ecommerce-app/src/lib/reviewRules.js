// Shared by the review form (instant feedback) and the API (the real check)
export const COMMENT_MIN = 10;
export const COMMENT_MAX = 500;

export function validateReview(input) {
  const rating = Number(input?.rating);
  const comment = typeof input?.comment === "string" ? input.comment.trim() : "";
  const errors = {};

  if (!Number.isInteger(rating) || rating < 1 || rating > 5) errors.rating = "Please choose a star rating.";
  if (comment.length < COMMENT_MIN) errors.comment = `Please write at least ${COMMENT_MIN} characters.`;
  else if (comment.length > COMMENT_MAX) errors.comment = `Please keep it under ${COMMENT_MAX} characters.`;

  return { values: { rating, comment }, errors };
}
