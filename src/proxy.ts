import { NextResponse, type NextRequest } from "next/server";
import { getSessionCookie } from "better-auth/cookies";

/**
 * A quick first check only: visitors without a session cookie are sent to the
 * sign-in page before any dashboard code runs. The real check, against the
 * database, happens in every dashboard page and every server action
 * (src/server/session.ts).
 */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (pathname === "/admin/login") return NextResponse.next();
  if (!getSessionCookie(request, { cookiePrefix: "nexium44" })) {
    return NextResponse.redirect(new URL("/admin/login", request.url));
  }
  return NextResponse.next();
}

export const config = { matcher: ["/admin/:path*"] };
