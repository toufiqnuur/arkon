import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";

import { type AuthRole, getAuthRouteRedirect } from "@/features/auth/proxy-rules";
import { auth } from "@/lib/auth/auth";

async function getSessionRole(request: NextRequest): Promise<AuthRole> {
  try {
    const session = await auth.api.getSession({ headers: request.headers });
    if (!session) {
      return "anonymous";
    }

    if (session.user.role === "artist" || session.user.role === "user") {
      return session.user.role;
    }

    return "unassigned";
  } catch {
    return "anonymous";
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
    "/login",
    "/register",
    "/onboarding",
    "/dashboard",
    "/dashboard/:path*",
    "/accounts",
    "/accounts/:path*",
  ],
};
