import { authError, errorResponse, readJson } from "@/lib/api";
import { addAddress, getAddresses } from "@/lib/addresses";
import { validateAddress } from "@/lib/contactRules";
import { getSession } from "@/lib/session";

// GET  /api/addresses                               -> { addresses }  (login)
// POST /api/addresses { label, street, city, zipcode } -> { addresses } (login)

export async function GET() {
  const session = await getSession();
  const error = authError(session);
  if (error) return error;

  return Response.json({ addresses: await getAddresses(session.userId) });
}

export async function POST(request) {
  const session = await getSession();
  const error = authError(session);
  if (error) return error;

  const body = await readJson(request);
  if (body === undefined) return errorResponse("Request body must be JSON.", 400);

  const { values, errors } = validateAddress((name) => body?.[name]);
  if (Object.keys(errors).length > 0) return Response.json({ errors }, { status: 422 });

  const result = await addAddress(session.userId, values);
  if (result.error) return errorResponse(result.error, result.status);
  return Response.json({ addresses: result.addresses }, { status: 201 });
}
