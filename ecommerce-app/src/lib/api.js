import "server-only";
import { timingSafeEqual } from "node:crypto";
import { getProduct } from "@/lib/products";

// Helpers shared by the Route Handlers in app/api

export function errorResponse(message, status) {
  return Response.json({ error: message }, { status });
}

// Returns an error response if the user isn't logged in, otherwise null:
//   const error = authError(session); if (error) return error;
export function authError(session) {
  return session ? null : errorResponse("Please log in first.", 401);
}

// The /api/admin/* routes are called by the separate admin app (../admin-app),
// server to server. It proves who it is with the shared secret ADMIN_API_KEY
// (set the same value in both apps' .env.local), sent in the x-admin-key header.
// Returns an error response, or null when the key is right.
export function adminKeyError(request) {
  const expected = process.env.ADMIN_API_KEY;
  if (!expected) return errorResponse("The admin API is not configured (ADMIN_API_KEY).", 503);

  const given = Buffer.from(request.headers.get("x-admin-key") ?? "");
  const wanted = Buffer.from(expected);
  // timingSafeEqual: comparing doesn't leak how many characters matched
  const isValid = given.length === wanted.length && timingSafeEqual(given, wanted);
  return isValid ? null : errorResponse("Invalid admin key.", 401);
}

// Parses a JSON request body; returns undefined if it isn't valid JSON
export async function readJson(request) {
  try {
    return await request.json();
  } catch {
    return undefined;
  }
}

// Parses a positive whole-number id from the URL; returns null otherwise
export function parseId(value) {
  return /^\d+$/.test(value) ? Number(value) : null;
}

// Returns the product id as a number, or null if there is no such product
export async function findProductId(params) {
  const { id } = await params;
  if (parseId(id) === null) return null;
  const product = await getProduct(id);
  return product?.id ?? null;
}
