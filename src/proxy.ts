import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE, decodeSessionToken } from "@/lib/auth/jwt";

/**
 * Optimistic route protection (Next.js 16 `proxy`, formerly `middleware`).
 * It only checks that a valid session cookie exists — no database access.
 * Real authorization happens in the Data Access Layer (src/lib/auth/dal.ts).
 */
export async function proxy(request: NextRequest) {
  const session = await decodeSessionToken(request.cookies.get(SESSION_COOKIE)?.value);

  if (!session) {
    const { pathname, search } = request.nextUrl;
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("next", `${pathname}${search}`);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*"],
};
