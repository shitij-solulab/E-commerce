import "server-only";
import seed from "@/seed/users.json";

// The Fake Store test users, saved in src/seed/users.json (passwords only as
// scrypt hashes). Kept locally so login and profiles work on any host, even
// where the Fake Store API can't be reached.

// Removes fields the app never shows
function toPublic({ passwordHash, ...user }) {
  return user;
}

// Returns the user (without the password hash), or null if not found
export async function getUser(id) {
  const user = seed.users.find((u) => String(u.id) === String(id));
  return user ? toPublic(user) : null;
}

// For lib/auth.js only: includes the password hash
export function findUserForLogin(username) {
  return seed.users.find((u) => u.username === username) ?? null;
}
