"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { ADMIN_USERNAMES, FAKE_STORE_URL } from "@/config";
import { createSession, deleteSession, getAdmin } from "@/lib/session";
import { storeApi } from "@/lib/store";

// Every action re-checks the session: Server Actions can be called directly

export async function loginAction(prevState, formData) {
  const username = formData.get("username")?.toString().trim() ?? "";
  const password = formData.get("password")?.toString() ?? "";
  if (!username || !password) return { error: "Please enter your username and password.", username };

  // Checked before the password, so non-admins learn nothing about their password here
  if (!ADMIN_USERNAMES.includes(username)) return { error: "This account doesn't have admin access.", username };

  let res;
  try {
    res = await fetch(`${FAKE_STORE_URL}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password }),
    });
  } catch {
    return { error: "Login service is unreachable. Please try again.", username };
  }
  if (res.status === 401) return { error: "Invalid username or password.", username };
  if (!res.ok) return { error: "Login failed. Please try again later.", username };

  await createSession((await res.json()).token);
  redirect("/");
}

export async function logoutAction() {
  await deleteSession();
  redirect("/login");
}

// Runs a change against the store API. Returns { error } for the form to show, or {} on success.
async function change(path, options) {
  if (!(await getAdmin())) redirect("/login");
  try {
    await storeApi(path, options);
  } catch (error) {
    return { error: error.message };
  }
  refresh(); // re-render the page with the new data
  return {};
}

// formData comes straight from the form: title, price, category, description, image.
// The store validates everything again (and checks the image's real type).
export async function addProductAction(prevState, formData) {
  if (!(await getAdmin())) redirect("/login");
  try {
    const { product } = await storeApi("/products", { method: "POST", body: formData });
    refresh();
    return { added: product };
  } catch (error) {
    // The form is reset after the action, so the typed values are sent back to refill it
    const values = Object.fromEntries(["title", "price", "category", "description"].map((k) => [k, formData.get(k)]));
    return { error: error.message, fieldErrors: error.fieldErrors ?? {}, values };
  }
}

export async function deleteProductAction(productId) {
  return change(`/products/${productId}`, { method: "DELETE" });
}

export async function updateOrderStatusAction(orderId, status) {
  return change(`/orders/${orderId}`, { method: "PATCH", body: { status } });
}

export async function answerQuestionAction(questionId, prevState, formData) {
  const answer = formData.get("answer")?.toString() ?? "";
  return change(`/questions/${questionId}`, { method: "PATCH", body: { answer } });
}

export async function deleteReviewAction(productId, username) {
  return change(`/reviews/${productId}/${encodeURIComponent(username)}`, { method: "DELETE" });
}
