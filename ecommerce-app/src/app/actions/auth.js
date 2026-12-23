"use server";

import { redirect } from "next/navigation";
import { login } from "@/lib/auth";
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

  try {
    const token = await login(username, password);
    await createSession(token);
  } catch (error) {
    return { error: error.message, username };
  }

  // redirect() must be called outside try/catch: it works by throwing
  redirect(safeRedirect(formData.get("redirectTo")));
}

export async function logoutAction() {
  await deleteSession();
  redirect("/");
}
