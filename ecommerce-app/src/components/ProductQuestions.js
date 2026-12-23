"use client";

import { useState } from "react";
import Link from "next/link";
import { formatDateTime } from "@/lib/dates";
import { QUESTION_LENGTH, validateText } from "@/lib/questionRules";
import { toast } from "@/lib/toast";

// username: the logged-in user (null when logged out).
// Questions are answered in the separate admin app.
export default function ProductQuestions({ productId, initialQuestions, username }) {
  const [questions, setQuestions] = useState(initialQuestions);

  const addQuestion = (question) => setQuestions((current) => [question, ...current]);

  return (
    <section className="mt-16" aria-labelledby="questions-heading">
      <h2 id="questions-heading" className="text-2xl font-bold text-gray-900">
        Questions &amp; Answers
      </h2>

      {username ? (
        <AskForm productId={productId} onAsked={addQuestion} />
      ) : (
        <p className="mt-4 text-sm text-gray-600">
          <Link href={`/login?redirect=/products/${productId}`} className="font-medium text-indigo-600 hover:text-indigo-700">
            Log in
          </Link>{" "}
          to ask a question.
        </p>
      )}

      {questions.length === 0 ? (
        <p className="mt-6 text-gray-600">No questions yet. Ask the first one!</p>
      ) : (
        <ul className="mt-6 space-y-4">
          {questions.map((q) => (
            <li key={q.id} className="rounded-xl border border-gray-200 p-4">
              <p className="font-medium text-gray-900">Q: {q.question}</p>
              <p className="mt-1 text-xs text-gray-500">
                Asked by {q.username} · {formatDateTime(q.createdAt)}
              </p>
              {q.answer ? (
                <p className="mt-3 text-gray-700">
                  <span className="font-medium text-indigo-600">A:</span> {q.answer}
                </p>
              ) : (
                <p className="mt-3 text-sm italic text-gray-500">Waiting for an answer from the store.</p>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function AskForm({ productId, onAsked }) {
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const [isSending, setIsSending] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    const { error: invalid } = validateText(text, QUESTION_LENGTH, "Question");
    setError(invalid ?? "");
    if (invalid) return;

    setIsSending(true);
    try {
      const res = await fetch(`/api/products/${productId}/questions`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: text }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.errors?.question ?? data.error ?? "Couldn't send your question.");
      onAsked(data.question);
      setText("");
      toast("Question posted");
    } catch (err) {
      setError(err.message);
    } finally {
      setIsSending(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="mt-4">
      <label htmlFor="question" className="block text-sm font-medium text-gray-700">
        Your question
      </label>
      <textarea
        id="question"
        rows={2}
        value={text}
        maxLength={QUESTION_LENGTH.max}
        onChange={(e) => setText(e.target.value)}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? "question-error" : undefined}
        className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-indigo-500 focus:outline-none aria-invalid:border-red-500"
      />
      {error && (
        <p id="question-error" className="mt-1 text-sm text-red-600">
          {error}
        </p>
      )}
      <button
        type="submit"
        disabled={isSending}
        className="mt-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
      >
        {isSending ? "Posting..." : "Ask question"}
      </button>
    </form>
  );
}
