import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE } from "@/lib/types";

/**
 * An optimistic check only: it looks at whether a session cookie exists so
 * signed-out visitors are redirected before any rendering starts. The real
 * check (signature and all) happens next to the data, in lib/data.ts.
 */
export function proxy(request: NextRequest) {
  const signedIn = request.cookies.has(SESSION_COOKIE);
  if (!signedIn) {
    return NextResponse.redirect(new URL("/login", request.url));
  }
  return NextResponse.next();
}

export const config = { matcher: ["/mail/:path*"] };
