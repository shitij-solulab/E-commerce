import { errorResponse, readJson } from "@/lib/api";
import { validateContact } from "@/lib/contactRules";
import { getProfile, saveProfile } from "@/lib/profiles";
import { getSession } from "@/lib/session";

// GET /api/profile                                                -> { profile }
// PUT /api/profile  { fullName, email, phone, street, city, zipcode } -> { profile }

export async function GET() {
  const session = await getSession();
  if (!session) return errorResponse("Please log in first.", 401);

  const profile = await getProfile(session.userId);
  if (!profile) return errorResponse("Profile not found.", 404);

  return Response.json({ profile });
}

export async function PUT(request) {
  const session = await getSession();
  if (!session) return errorResponse("Please log in first.", 401);

  const body = await readJson(request);
  if (body === undefined) return errorResponse("Request body must be JSON.", 400);

  const { values, errors } = validateContact((name) => body?.[name]);
  if (Object.keys(errors).length > 0) return Response.json({ errors }, { status: 422 });

  await saveProfile(session.userId, values);
  return Response.json({ profile: await getProfile(session.userId) });
}
