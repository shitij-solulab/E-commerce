"use server";

import { redirect } from "next/navigation";
import { verifyLogin } from "@/lib/auth";
import { createSession, deleteSession } from "@/lib/session";

// Only allow redirects to pages on this site (blocks "//evil.com")
function safeRedirect(path) {
  return typeof path === "string" && path.startsWith("/") && !path.startsWith("//")
    ? path
    : "/products";
}

export async function loginAction(prevState, formData) {
  const username = formData.get("username")?.toString().trim() ?? "";
  const password = formData.get("password")?.toString() ?? "";

  if (!username || !password) {
    return { error: "Please enter your username and password.", username };
  }

  const user = await verifyLogin(username, password);
  if (!user) return { error: "Invalid username or password", username };

  try {
    await createSession(user);
  } catch (error) {
    console.error(error.message); // e.g. SESSION_SECRET not set
    return { error: "Login is not available right now. Please try again later.", username };
  }

  // redirect() must be called outside try/catch: it works by throwing
  redirect(safeRedirect(formData.get("redirectTo")));
}

export async function logoutAction() {
  await deleteSession();
  redirect("/");
}
