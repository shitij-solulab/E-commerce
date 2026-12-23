import { NextResponse } from "next/server";
import { SESSION_COOKIE } from "@/config";

// Quick check before a page renders: no cookie -> login page.
// Every page and action still checks the session itself (lib/session.js).
export function proxy(request) {
  const isLoggedIn = request.cookies.has(SESSION_COOKIE);
  const isLoginPage = request.nextUrl.pathname === "/login";

  if (!isLoggedIn && !isLoginPage) return NextResponse.redirect(new URL("/login", request.url));
  return NextResponse.next();
}

export const config = {
  // Everything except Next.js internals and static files
  matcher: ["/((?!_next/|favicon.ico).*)"],
};
