import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { io } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { SESSION_COOKIE } from "@/config/site";

const ONE_WEEK_SECONDS = 60 * 60 * 24 * 7;

// The session cookie is "<payload>.<signature>": payload is { sub, user, exp } as
// base64url JSON, signed with SESSION_SECRET (HMAC-SHA256). Without the secret
// nobody can make or change a cookie, so its user id can be trusted.

function getSecret() {
  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error("SESSION_SECRET is missing or too short (min 32 characters). Set it in .env.local / Vercel.");
  }
  return secret;
}

const sign = (payload) => createHmac("sha256", getSecret()).update(payload).digest("base64url");

// Returns { userId, username } for a valid, unexpired token, otherwise null
function readToken(token) {
  try {
    const [payload, signature] = token.split(".");
    const expected = Buffer.from(sign(payload));
    const given = Buffer.from(signature ?? "");
    if (given.length !== expected.length || !timingSafeEqual(given, expected)) return null;

    const { sub, user, exp } = JSON.parse(Buffer.from(payload, "base64url").toString());
    if (!sub || !user || Date.now() / 1000 > exp) return null;
    return { userId: sub, username: user };
  } catch (error) {
    if (error.message.startsWith("SESSION_SECRET")) console.error(error.message);
    return null;
  }
}

// Returns { userId, username } or null when logged out
export async function getSession() {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return null;
  // readToken checks the expiry with Date.now(); with Cache Components a time value
  // must come after io(), so it's read per request, never baked into a prerender.
  await io();
  return readToken(token);
}

// Use in protected pages: sends logged-out users to the login page
export async function requireSession(returnTo) {
  const session = await getSession();
  if (!session) redirect(`/login?redirect=${encodeURIComponent(returnTo)}`);
  return session;
}

// user: { userId, username } from lib/auth.js
export async function createSession({ userId, username }) {
  const exp = Math.floor(Date.now() / 1000) + ONE_WEEK_SECONDS;
  const payload = Buffer.from(JSON.stringify({ sub: userId, user: username, exp })).toString("base64url");

  (await cookies()).set(SESSION_COOKIE, `${payload}.${sign(payload)}`, {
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
