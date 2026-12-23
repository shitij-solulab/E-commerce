import { adminKeyError, errorResponse, readJson } from "@/lib/api";
import { verifyLogin } from "@/lib/auth";

// POST /api/admin/login  { username, password } -> { user: { userId, username } }  (admin app only)
// Checks the credentials for the admin app; the admin app decides who is an admin.
export async function POST(request) {
  const keyError = adminKeyError(request);
  if (keyError) return keyError;

  const body = await readJson(request);
  if (typeof body?.username !== "string" || typeof body?.password !== "string") {
    return errorResponse("username and password are required.", 400);
  }

  const user = await verifyLogin(body.username.trim(), body.password);
  if (!user) return errorResponse("Invalid username or password.", 401);
  return Response.json({ user });
}
