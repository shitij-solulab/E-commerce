import "server-only";
import { readCollection, updateDb } from "@/lib/db";

// question: { id, productId, username, question, answer, createdAt, answeredAt }
// Logged-in users ask; admins answer.

const UNANSWERED_LIMIT_PER_USER = 3; // per product, to stop spam

// Newest first
export async function getQuestions(productId) {
  const questions = await readCollection("questions");
  return questions.filter((q) => q.productId === productId).toReversed();
}

// Unanswered questions across all products, oldest first (admin only)
export async function getUnansweredQuestions() {
  const questions = await readCollection("questions");
  return questions.filter((q) => !q.answer);
}

// Returns { question } or { error, status }
export function askQuestion(productId, username, text) {
  return updateDb((db) => {
    const waiting = db.questions.filter(
      (q) => q.productId === productId && q.username === username && !q.answer
    ).length;
    if (waiting >= UNANSWERED_LIMIT_PER_USER) {
      return { error: "Please wait for your earlier questions to be answered.", status: 429 };
    }

    const question = {
      id: (db.questions.at(-1)?.id ?? 0) + 1,
      productId,
      username,
      question: text,
      answer: null,
      createdAt: new Date().toISOString(),
      answeredAt: null,
    };
    db.questions.push(question);
    return { question };
  });
}

// Sets (or edits) the answer. Returns { question } or { error, status }.
export function answerQuestion(questionId, text) {
  return updateDb((db) => {
    const question = db.questions.find((q) => q.id === questionId);
    if (!question) return { error: "Question not found.", status: 404 };
    Object.assign(question, { answer: text, answeredAt: new Date().toISOString() });
    return { question };
  });
}
