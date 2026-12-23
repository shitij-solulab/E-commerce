import "server-only";
import { API_BASE_URL } from "@/config/site";

// Logs in with the Fake Store API and returns the token.
// Test accounts: https://fakestoreapi.com/users
export async function login(username, password) {
  const res = await fetch(`${API_BASE_URL}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password }),
  });

  if (res.status === 401) throw new Error("Invalid username or password");
  if (!res.ok) {
    // Shows up in the server logs (e.g. Vercel → Logs), so the real cause can be found.
    // A 403 here usually means Fake Store's firewall is blocking the hosting provider.
    console.error(`Fake Store login failed: ${res.status} ${res.statusText}`, (await res.text()).slice(0, 200));
    throw new Error("Login failed. Please try again later.");
  }

  const { token } = await res.json();
  return token;
}
