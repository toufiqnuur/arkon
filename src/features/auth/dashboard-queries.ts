import { queryOptions } from "@tanstack/react-query";
import type { DashboardProfile } from "@/features/auth/schema";
import { dashboardProfileResponseSchema } from "@/features/auth/schema";

export const dashboardProfileQueryKey = ["dashboard", "profile"] as const;

async function fetchDashboardProfile(): Promise<DashboardProfile> {
  const response = await fetch("/api/dashboard/profile", {
    credentials: "include",
  });

  const payload: unknown = await response.json();

  if (!response.ok) {
    throw new Error("Gagal memuat data profil.");
  }

  return dashboardProfileResponseSchema.parse(payload).data;
}

export const dashboardProfileQueryOptions = queryOptions({
  queryKey: dashboardProfileQueryKey,
  queryFn: fetchDashboardProfile,
  staleTime: 30_000,
  refetchOnWindowFocus: false,
});
