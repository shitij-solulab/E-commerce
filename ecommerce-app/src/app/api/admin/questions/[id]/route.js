import { adminKeyError, errorResponse, parseId, readJson } from "@/lib/api";
import { ANSWER_LENGTH, validateText } from "@/lib/questionRules";
import { answerQuestion } from "@/lib/questions";

// PATCH /api/admin/questions/:id  { answer } -> { question }  (admin app only)
export async function PATCH(request, { params }) {
  const keyError = adminKeyError(request);
  if (keyError) return keyError;

  const questionId = parseId((await params).id);
  if (questionId === null) return errorResponse("Question not found.", 404);

  const body = await readJson(request);
  if (body === undefined) return errorResponse("Request body must be JSON.", 400);

  const { text, error: invalid } = validateText(body?.answer, ANSWER_LENGTH, "Answer");
  if (invalid) return Response.json({ errors: { answer: invalid } }, { status: 422 });

  const result = await answerQuestion(questionId, text);
  if (result.error) return errorResponse(result.error, result.status);
  return Response.json({ question: result.question });
}
