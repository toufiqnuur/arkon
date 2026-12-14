import { queryOptions } from "@tanstack/react-query";

import type { UpdateArtistPageValues } from "@/features/artists/schema/dashboard-schema";
import {
  artistMediaDeleteResponseSchema,
  dashboardArtistPageResponseSchema,
  dashboardErrorResponseSchema,
  dashboardOverviewResponseSchema,
} from "@/features/artists/schema/dashboard-schema";

export const dashboardOverviewQueryKey = ["dashboard", "overview"] as const;

async function fetchDashboardOverview() {
  const response = await fetch("/api/dashboard/overview", {
    credentials: "include",
  });
  const payload: unknown = await response.json();

  if (!response.ok) {
    const error = dashboardErrorResponseSchema.safeParse(payload);

    throw new Error(error.success ? error.data.error.message : "Gagal memuat data dashboard.");
  }

  return dashboardOverviewResponseSchema.parse(payload).data;
}

export const dashboardOverviewQueryOptions = queryOptions({
  queryKey: dashboardOverviewQueryKey,
  queryFn: fetchDashboardOverview,
  staleTime: 30_000,
  refetchOnWindowFocus: false,
});

export const dashboardArtistPageQueryKey = ["dashboard", "artist-page"] as const;

async function fetchDashboardArtistPage() {
  const response = await fetch("/api/dashboard/artist-page", {
    credentials: "include",
  });
  const payload: unknown = await response.json();

  if (!response.ok) {
    const error = dashboardErrorResponseSchema.safeParse(payload);

    throw new Error(error.success ? error.data.error.message : "Gagal memuat halaman artist.");
  }

  return dashboardArtistPageResponseSchema.parse(payload).data;
}

export const dashboardArtistPageQueryOptions = queryOptions({
  queryKey: dashboardArtistPageQueryKey,
  queryFn: fetchDashboardArtistPage,
  staleTime: 30_000,
  refetchOnWindowFocus: false,
});

export async function deleteArtistMediaUpload(key: string) {
  const response = await fetch("/api/dashboard/artist-page/media", {
    method: "DELETE",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ key }),
  });
  const payload: unknown = await response.json();

  if (!response.ok) {
    const error = dashboardErrorResponseSchema.safeParse(payload);

    throw new Error(error.success ? error.data.error.message : "Gagal membersihkan media halaman.");
  }

  return artistMediaDeleteResponseSchema.parse(payload).data;
}

export async function updateDashboardArtistPage(input: UpdateArtistPageValues) {
  const response = await fetch("/api/dashboard/artist-page", {
    method: "PATCH",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(input),
  });
  const payload: unknown = await response.json();

  if (!response.ok) {
    const error = dashboardErrorResponseSchema.safeParse(payload);

    throw new Error(error.success ? error.data.error.message : "Gagal menyimpan halaman artist.");
  }

  return dashboardArtistPageResponseSchema.parse(payload).data;
}
