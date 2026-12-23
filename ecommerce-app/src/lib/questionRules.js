// Shared by the question form (browser) and the API (server)
export const QUESTION_LENGTH = { min: 10, max: 300 };
export const ANSWER_LENGTH = { min: 2, max: 500 };

// Returns the trimmed text, or { error } if it's missing or the wrong length
export function validateText(raw, { min, max }, label) {
  const text = typeof raw === "string" ? raw.trim() : "";
  if (text.length < min) return { error: `${label} must be at least ${min} characters.` };
  if (text.length > max) return { error: `${label} must be at most ${max} characters.` };
  return { text };
}
