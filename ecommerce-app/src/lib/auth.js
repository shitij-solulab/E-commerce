import "server-only";
import { scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { findUserForLogin } from "@/lib/users";

const scryptAsync = promisify(scrypt);

// Hashed once, so unknown usernames take as long to check as real ones
// (the timing doesn't reveal which usernames exist).
const DUMMY_HASH = "scrypt$AAAAAAAAAAAAAAAAAAAAAA$AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA";

// Stored format: scrypt$<salt>$<hash>, both base64url
async function matchesHash(password, stored) {
  const [, salt, expected] = stored.split("$");
  const expectedBytes = Buffer.from(expected, "base64url");
  const actual = await scryptAsync(password, Buffer.from(salt, "base64url"), expectedBytes.length);
  return timingSafeEqual(actual, expectedBytes);
}

// Checks the username and password. Returns { userId, username } or null.
export async function verifyLogin(username, password) {
  const user = findUserForLogin(username);
  const isValid = await matchesHash(password, user?.passwordHash ?? DUMMY_HASH);
  return user && isValid ? { userId: user.id, username: user.username } : null;
}
