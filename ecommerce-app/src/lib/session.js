import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { SESSION_COOKIE } from "@/config/site";

const ONE_WEEK_SECONDS = 60 * 60 * 24 * 7;

// The Fake Store token is a JWT whose payload holds { sub, user }
// (sub is the user id).
// We can't verify its signature (the API does not share its secret),
// so we only read it. The cookie is httpOnly, so page scripts can't read it.
function readToken(token) {
  try {
    const payload = JSON.parse(Buffer.from(token.split(".")[1], "base64url").toString());
    return payload.user && payload.sub ? { userId: payload.sub, username: payload.user } : null;
  } catch {
    return null;
  }
}

// Returns { userId, username } or null when logged out
export async function getSession() {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  return token ? readToken(token) : null;
}

// Use in protected pages: sends logged-out users to the login page
export async function requireSession(returnTo) {
  const session = await getSession();
  if (!session) redirect(`/login?redirect=${encodeURIComponent(returnTo)}`);
  return session;
}

export async function createSession(token) {
  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: ONE_WEEK_SECONDS,
  });
}

export async function deleteSession() {
  (await cookies()).delete(SESSION_COOKIE);
}
