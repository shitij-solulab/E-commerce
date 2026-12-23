// User details from the Fake Store API, cached per user id.
"use cache";

import { API_BASE_URL } from "@/config/site";

// Returns the user without the password field, or null if not found
export async function getUser(id) {
  const res = await fetch(`${API_BASE_URL}/users/${id}`);
  if (!res.ok) throw new Error(`Failed to load user ${id} (${res.status})`);

  const text = await res.text();
  if (!text) return null;

  const { password, __v, ...user } = JSON.parse(text); // drop fields we never show
  return user;
}
