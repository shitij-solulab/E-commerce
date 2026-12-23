import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { ADMIN_USERNAMES, SESSION_COOKIE } from "@/config";

const EIGHT_HOURS_SECONDS = 60 * 60 * 8; // admin sessions are kept short

// The cookie holds the Fake Store token (a JWT with { sub, user }).
// Returns { username } for an admin, otherwise null.
export async function getAdmin() {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return null;
  try {
    const { user } = JSON.parse(Buffer.from(token.split(".")[1], "base64url").toString());
    return ADMIN_USERNAMES.includes(user) ? { username: user } : null;
  } catch {
    return null;
  }
}

// Use in every admin page
export async function requireAdmin() {
  const admin = await getAdmin();
  if (!admin) redirect("/login");
  return admin;
}

export async function createSession(token) {
  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: EIGHT_HOURS_SECONDS,
  });
}

export async function deleteSession() {
  (await cookies()).delete(SESSION_COOKIE);
}
