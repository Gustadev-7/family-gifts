import { type NextRequest, NextResponse } from "next/server";
import { COOKIE_SESSAO } from "./lib/cookie";

// Quick check only: no cookie → login screen. The real check (session in the
// database, not expired) happens on the server in getSessao(), used by every
// protected page and API route.

export function proxy(request: NextRequest) {
  if (!request.cookies.has(COOKIE_SESSAO)) {
    return NextResponse.redirect(new URL("/entrar", request.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: [
    "/",
    "/inicio/:path*",
    "/gosto/:path*",
    "/sorteado/:path*",
    "/organizar/:path*",
    "/revelacao/:path*",
  ],
};
