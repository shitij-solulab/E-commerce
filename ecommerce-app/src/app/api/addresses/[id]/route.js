import { authError, errorResponse, parseId, readJson } from "@/lib/api";
import { deleteAddress, setDefaultAddress } from "@/lib/addresses";
import { getSession } from "@/lib/session";

// PATCH  /api/addresses/:id { isDefault: true } -> { addresses }  (login: make it the default)
// DELETE /api/addresses/:id                     -> { addresses }  (login)

export async function PATCH(request, { params }) {
  const session = await getSession();
  const error = authError(session);
  if (error) return error;

  const addressId = parseId((await params).id);
  if (addressId === null) return errorResponse("Address not found.", 404);

  const body = await readJson(request);
  if (body?.isDefault !== true) return errorResponse("Only { isDefault: true } is supported.", 400);

  const result = await setDefaultAddress(session.userId, addressId);
  if (result.error) return errorResponse(result.error, result.status);
  return Response.json({ addresses: result.addresses });
}

export async function DELETE(_request, { params }) {
  const session = await getSession();
  const error = authError(session);
  if (error) return error;

  const addressId = parseId((await params).id);
  if (addressId === null) return errorResponse("Address not found.", 404);

  const result = await deleteAddress(session.userId, addressId);
  if (result.error) return errorResponse(result.error, result.status);
  return Response.json({ addresses: result.addresses });
}
