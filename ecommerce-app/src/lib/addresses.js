import "server-only";
import { readCollection, updateDb } from "@/lib/db";

// db.addresses: { [userId]: [{ id, label, street, city, zipcode, isDefault }] }
// Exactly one address is the default whenever the user has any.

export const MAX_ADDRESSES = 5;

export async function getAddresses(userId) {
  const addresses = await readCollection("addresses");
  return addresses[userId] ?? [];
}

// values must already be validated (see lib/contactRules.js).
// Returns { addresses } or { error, status }.
export function addAddress(userId, values) {
  return updateDb((db) => {
    const list = db.addresses[userId] ?? [];
    if (list.length >= MAX_ADDRESSES) {
      return { error: `You can save up to ${MAX_ADDRESSES} addresses.`, status: 409 };
    }
    const id = Math.max(0, ...list.map((a) => a.id)) + 1;
    db.addresses[userId] = [...list, { id, ...values, isDefault: list.length === 0 }];
    return { addresses: db.addresses[userId] };
  });
}

// Returns { addresses } or { error, status }
export function setDefaultAddress(userId, addressId) {
  return updateDb((db) => {
    const list = db.addresses[userId] ?? [];
    if (!list.some((a) => a.id === addressId)) return { error: "Address not found.", status: 404 };
    db.addresses[userId] = list.map((a) => ({ ...a, isDefault: a.id === addressId }));
    return { addresses: db.addresses[userId] };
  });
}

// Returns { addresses } or { error, status }. If the default is deleted, the first one left becomes the default.
export function deleteAddress(userId, addressId) {
  return updateDb((db) => {
    const list = db.addresses[userId] ?? [];
    const removed = list.find((a) => a.id === addressId);
    if (!removed) return { error: "Address not found.", status: 404 };

    const rest = list.filter((a) => a.id !== addressId);
    if (removed.isDefault && rest.length > 0) rest[0] = { ...rest[0], isDefault: true };
    db.addresses[userId] = rest;
    return { addresses: rest };
  });
}
