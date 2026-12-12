import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";

import { getAuthRouteRedirect } from "@/features/auth/proxy-rules";
import { auth } from "@/lib/auth/auth";

async function getSessionRole(request: NextRequest) {
  try {
    const session = await auth.api.getSession({ headers: request.headers });
    return session?.user.role ?? null;
  } catch {
    return null;
  }
}

export async function proxy(request: NextRequest) {
  const role = await getSessionRole(request);
  const redirectPath = getAuthRouteRedirect(request.nextUrl.pathname, role);

  if (redirectPath !== null) {
    return NextResponse.redirect(new URL(redirectPath, request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/dashboard",
    "/dashboard/:path*",
    "/accounts",
    "/accounts/:path*",
    "/auth",
    "/auth/:path*",
  ],
};
