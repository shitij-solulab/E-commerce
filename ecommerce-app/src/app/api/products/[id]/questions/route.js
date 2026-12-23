import { authError, errorResponse, findProductId, readJson } from "@/lib/api";
import { QUESTION_LENGTH, validateText } from "@/lib/questionRules";
import { askQuestion, getQuestions } from "@/lib/questions";
import { getSession } from "@/lib/session";

// GET  /api/products/:id/questions             -> { questions }  (public)
// POST /api/products/:id/questions { question } -> { question }   (login)

export async function GET(_request, { params }) {
  const productId = await findProductId(params);
  if (!productId) return errorResponse("Product not found.", 404);

  return Response.json({ questions: await getQuestions(productId) });
}

export async function POST(request, { params }) {
  const session = await getSession();
  const error = authError(session);
  if (error) return error;

  const productId = await findProductId(params);
  if (!productId) return errorResponse("Product not found.", 404);

  const body = await readJson(request);
  if (body === undefined) return errorResponse("Request body must be JSON.", 400);

  const { text, error: invalid } = validateText(body?.question, QUESTION_LENGTH, "Question");
  if (invalid) return Response.json({ errors: { question: invalid } }, { status: 422 });

  const result = await askQuestion(productId, session.username, text);
  if (result.error) return errorResponse(result.error, result.status);
  return Response.json({ question: result.question }, { status: 201 });
}
