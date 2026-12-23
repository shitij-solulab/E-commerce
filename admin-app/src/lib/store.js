import "server-only";

// The store app (../ecommerce-app) owns the data. This app reads and changes it
// through the store's /api/admin/* routes, proving itself with the shared ADMIN_API_KEY.
// body: a plain object (sent as JSON) or FormData (sent as multipart, e.g. with an image).
// Throws an Error with the store's message; err.fieldErrors holds per-field errors (422).
export async function storeApi(path, { method = "GET", body } = {}) {
  const { STORE_URL, ADMIN_API_KEY } = process.env;
  if (!STORE_URL || !ADMIN_API_KEY) throw new Error("Set STORE_URL and ADMIN_API_KEY in .env.local.");

  const isJson = body !== undefined && !(body instanceof FormData);
  let res;
  try {
    res = await fetch(`${STORE_URL}/api/admin${path}`, {
      method,
      headers: { "x-admin-key": ADMIN_API_KEY, ...(isJson && { "Content-Type": "application/json" }) },
      body: isJson ? JSON.stringify(body) : body,
      cache: "no-store", // admin screens must always show the latest data
    });
  } catch {
    throw new Error(`Can't reach the store at ${STORE_URL}. Is it running?`);
  }

  if (res.status === 204) return null;
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const error = new Error(data.error ?? Object.values(data.errors ?? {})[0] ?? "The store returned an error.");
    error.fieldErrors = data.errors;
    throw error;
  }
  return data;
}
