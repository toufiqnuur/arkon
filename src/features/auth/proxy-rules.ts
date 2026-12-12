export type AuthRole = "anonymous" | "unassigned" | "user" | "artist";

export function getAuthRouteRedirect(pathname: string, role: AuthRole): string | null {
  const isDashboardRoute = pathname === "/dashboard" || pathname.startsWith("/dashboard/");
  const isAccountsRoute = pathname === "/accounts" || pathname.startsWith("/accounts/");
  const isLoginRoute = pathname === "/login";
  const isRegisterRoute = pathname === "/register";
  const isOnboardingRoute = pathname === "/onboarding";
  const isRoleAwareRoute =
    isDashboardRoute || isAccountsRoute || isLoginRoute || isRegisterRoute || isOnboardingRoute;

  if (!isRoleAwareRoute) {
    return null;
  }

  if (role === "unassigned") {
    return isOnboardingRoute ? null : "/onboarding";
  }

  if (role === "anonymous") {
    if (isDashboardRoute || isAccountsRoute || isOnboardingRoute) {
      return "/login";
    }

    return null;
  }

  const roleDestination = role === "artist" ? "/dashboard/panggung" : "/explore";

  if (isOnboardingRoute || isLoginRoute || isRegisterRoute) {
    return roleDestination;
  }

  if (isDashboardRoute) {
    return role === "artist" ? null : "/explore";
  }

  return role === "user" ? null : roleDestination;
}
