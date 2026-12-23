import "server-only";
import { readCollection, updateDb } from "@/lib/db";
import { getUser } from "@/lib/users";

// Fake Store doesn't save changes to users, so edits are stored here
// and laid over the Fake Store details.
// db.profiles: { [userId]: { fullName, email, phone, street, city, zipcode, updatedAt } }

function fromFakeStore(user) {
  return {
    fullName: `${user.name.firstname} ${user.name.lastname}`,
    email: user.email,
    phone: user.phone,
    street: `${user.address.number} ${user.address.street}`,
    city: user.address.city,
    zipcode: user.address.zipcode,
  };
}

// Returns { username, fullName, email, phone, street, city, zipcode } or null
export async function getProfile(userId) {
  const [user, profiles] = await Promise.all([getUser(userId), readCollection("profiles")]);
  if (!user) return null;

  const { updatedAt, ...saved } = profiles[userId] ?? {};
  return { username: user.username, ...fromFakeStore(user), ...saved };
}

// values must already be validated (see lib/contactRules.js)
export function saveProfile(userId, values) {
  return updateDb((db) => {
    db.profiles[userId] = { ...values, updatedAt: new Date().toISOString() };
    return db.profiles[userId];
  });
}
