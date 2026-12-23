import { NextResponse } from "next/server";
import { PROTECTED_ROUTES, SESSION_COOKIE } from "@/config/site";

// Runs before a page renders. This is a quick check that the cookie
// exists; protected pages also check the session themselves.
export function proxy(request) {
  const { pathname, search } = request.nextUrl;
  const isLoggedIn = request.cookies.has(SESSION_COOKIE);

  const isProtected = PROTECTED_ROUTES.some(
    (route) => pathname === route || pathname.startsWith(`${route}/`)
  );

  if (isProtected && !isLoggedIn) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("redirect", pathname + search);
    return NextResponse.redirect(loginUrl);
  }

  // Logged-in users don't need the login page
  if (pathname === "/login" && isLoggedIn) {
    return NextResponse.redirect(new URL("/products", request.url));
  }

  return NextResponse.next();
}

export const config = {
  // Must list the same pages as PROTECTED_ROUTES (config can't import values)
  matcher: ["/cart/:path*", "/checkout/:path*", "/wishlist/:path*", "/profile/:path*", "/orders/:path*", "/login"],
};
