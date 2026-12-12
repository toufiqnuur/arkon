export type AuthRole = "user" | "artist";

export function getAuthRouteRedirect(pathname: string, role: AuthRole | null): string | null {
  const isDashboardRoute = pathname === "/dashboard" || pathname.startsWith("/dashboard/");
  const isAccountsRoute = pathname === "/accounts" || pathname.startsWith("/accounts/");
  const isAuthRoute = pathname === "/auth" || pathname.startsWith("/auth/");

  if (isDashboardRoute) {
    if (role === null) {
      return "/auth/login";
    }

    if (role !== "artist") {
      return "/";
    }
  }

  if (isAccountsRoute) {
    if (role === null) {
      return "/auth/login";
    }

    if (role !== "user") {
      return "/";
    }
  }

  if (isAuthRoute && role !== null) {
    return role === "artist" ? "/dashboard" : "/";
  }

  return null;
}
