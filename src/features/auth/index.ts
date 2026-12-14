/** Public API feature auth: komponen, hooks, query client, dan schema client-safe. */

export { DemoLoginButton } from "./components/demo-login-button";
export { ProfileForm } from "./components/profile-form";
export { SocialLoginButton } from "./components/social-login-button";
export { AccountProfile } from "./pages/account-profile-pages";
export { DashboardProfile } from "./pages/dashboard-profile-pages";
export { LoginPanel } from "./pages/login-pages";
export { OnboardingPanel } from "./pages/onboarding-pages";
export { RegisterPanel } from "./pages/register-pages";
export { accountProfileQueryKey, accountProfileQueryOptions } from "./queries/account-queries";
export {
  dashboardProfileQueryKey,
  dashboardProfileQueryOptions,
} from "./queries/dashboard-queries";
// Type AccountProfile dan DashboardProfile dari schema tidak diexport karena
// bentrok dengan nama komponen pages; akses lewat @/features/auth/schema.
export type {
  LoginInput,
  ProfileUpdateInput,
  ProfileUpdateValues,
  RegisterInput,
  UserRole,
} from "./schema";
export {
  accountProfileResponseSchema,
  accountProfileSchema,
  dashboardProfileResponseSchema,
  dashboardProfileSchema,
  loginSchema,
  profileUpdateSchema,
  registerSchema,
  registrationRoleSchema,
  userRoleSchema,
} from "./schema";
export { useLogout } from "./use-logout";
