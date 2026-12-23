"use client";

import { useActionState } from "react";
import { answerQuestionAction } from "@/app/actions";

export default function AnswerForm({ questionId }) {
  const [state, formAction, isPending] = useActionState(answerQuestionAction.bind(null, questionId), {});
  const inputId = `answer-${questionId}`;

  return (
    <form action={formAction} className="mt-3">
      <label htmlFor={inputId} className="sr-only">
        Answer
      </label>
      <div className="flex gap-2">
        <input
          id={inputId}
          name="answer"
          required
          minLength={2}
          maxLength={500}
          placeholder="Write the store's answer..."
          className="flex-1 rounded-lg border border-gray-300 px-3 py-1.5 text-sm focus:border-indigo-500 focus:outline-none"
        />
        <button
          type="submit"
          disabled={isPending}
          className="rounded-lg bg-indigo-600 px-4 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
        >
          {isPending ? "Saving..." : "Answer"}
        </button>
      </div>
      {state.error && (
        <p role="alert" className="mt-1 text-sm text-red-600">
          {state.error}
        </p>
      )}
    </form>
  );
}
