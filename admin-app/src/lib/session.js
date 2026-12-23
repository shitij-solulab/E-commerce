import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { io } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { ADMIN_USERNAMES, SESSION_COOKIE } from "@/config";

const EIGHT_HOURS_SECONDS = 60 * 60 * 8; // admin sessions are kept short

// The cookie is "<payload>.<signature>": payload { user, exp } as base64url JSON,
// signed with this app's SESSION_SECRET (HMAC-SHA256), so it can't be forged.

function getSecret() {
  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error("SESSION_SECRET is missing or too short (min 32 characters). Set it in .env.local / Vercel.");
  }
  return secret;
}

const sign = (payload) => createHmac("sha256", getSecret()).update(payload).digest("base64url");

// Returns { username } for a valid admin session, otherwise null
export async function getAdmin() {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return null;
  await io(); // the expiry check below uses Date.now(), which must come after io()
  try {
    const [payload, signature] = token.split(".");
    const expected = Buffer.from(sign(payload));
    const given = Buffer.from(signature ?? "");
    if (given.length !== expected.length || !timingSafeEqual(given, expected)) return null;

    const { user, exp } = JSON.parse(Buffer.from(payload, "base64url").toString());
    // Re-checked on every request, so removing someone from ADMIN_USERNAMES locks them out
    return ADMIN_USERNAMES.includes(user) && Date.now() / 1000 < exp ? { username: user } : null;
  } catch (error) {
    if (error.message.startsWith("SESSION_SECRET")) console.error(error.message);
    return null;
  }
}

// Use in every admin page
export async function requireAdmin() {
  const admin = await getAdmin();
  if (!admin) redirect("/login");
  return admin;
}

export async function createSession(username) {
  const exp = Math.floor(Date.now() / 1000) + EIGHT_HOURS_SECONDS;
  const payload = Buffer.from(JSON.stringify({ user: username, exp })).toString("base64url");

  (await cookies()).set(SESSION_COOKIE, `${payload}.${sign(payload)}`, {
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
