import { Suspense } from "react";
import AnswerForm from "@/components/AnswerForm";
import { formatDateTime } from "@/lib/format";
import { getProductTitles } from "@/lib/products";
import { requireAdmin } from "@/lib/session";
import { storeApi } from "@/lib/store";

export const metadata = { title: "Questions" };

export default function QuestionsPage() {
  return (
    <>
      <h1 className="text-3xl font-bold">Unanswered questions</h1>
      <p className="mt-1 text-sm text-gray-500">Answers show up on the product page in the store.</p>
      <Suspense fallback={<div className="mt-8 h-64 animate-pulse rounded-xl bg-gray-200" />}>
        <Questions />
      </Suspense>
    </>
  );
}

async function Questions() {
  await requireAdmin();
  const [{ questions }, titles] = await Promise.all([storeApi("/questions"), getProductTitles()]);

  if (questions.length === 0) {
    return (
      <p className="mt-8 rounded-xl border border-gray-200 bg-white p-10 text-center text-gray-600">
        All questions are answered.
      </p>
    );
  }

  return (
    <ul className="mt-8 space-y-4">
      {questions.map((q) => (
        <li key={q.id} className="rounded-xl border border-gray-200 bg-white p-5">
          <p className="text-xs uppercase tracking-wide text-gray-500">
            {titles.get(q.productId) ?? `Product ${q.productId}`}
          </p>
          <p className="mt-2 font-medium">{q.question}</p>
          <p className="mt-1 text-xs text-gray-500">
            Asked by {q.username} · {formatDateTime(q.createdAt)}
          </p>
          <AnswerForm questionId={q.id} />
        </li>
      ))}
    </ul>
  );
}
