import { adminKeyError } from "@/lib/api";
import { getUnansweredQuestions } from "@/lib/questions";

// GET /api/admin/questions -> { questions }  (admin app only: unanswered, oldest first)
export async function GET(request) {
  const keyError = adminKeyError(request);
  if (keyError) return keyError;

  return Response.json({ questions: await getUnansweredQuestions() });
}
