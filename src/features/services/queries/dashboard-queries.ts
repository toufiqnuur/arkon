import { queryOptions } from "@tanstack/react-query";

import { dashboardErrorResponseSchema } from "@/features/artists/schema/dashboard-schema";
import type {
  DashboardServiceFilter,
  ServiceFormValues,
} from "@/features/services/schema/dashboard-schema";
import {
  dashboardServiceArchiveResponseSchema,
  dashboardServiceCreateResponseSchema,
  dashboardServiceDeleteResponseSchema,
  dashboardServiceImagesCleanupResponseSchema,
  dashboardServiceImagesResponseSchema,
  dashboardServicesResponseSchema,
  dashboardServiceUpdateResponseSchema,
} from "@/features/services/schema/dashboard-schema";

export const dashboardServicesQueryKey = ["dashboard", "services"] as const;

async function fetchDashboardServices(filter: DashboardServiceFilter) {
  const response = await fetch(`/api/dashboard/services?filter=${filter}`, {
    credentials: "include",
  });
  const payload: unknown = await response.json();

  if (!response.ok) {
    const error = dashboardErrorResponseSchema.safeParse(payload);

    throw new Error(error.success ? error.data.error.message : "Gagal memuat data layanan.");
  }

  return dashboardServicesResponseSchema.parse(payload).data;
}

export function dashboardServicesQueryOptions(filter: DashboardServiceFilter) {
  return queryOptions({
    queryKey: [...dashboardServicesQueryKey, filter],
    queryFn: () => fetchDashboardServices(filter),
    staleTime: 30_000,
    refetchOnWindowFocus: false,
  });
}

export async function updateDashboardServiceArchive(id: string, action: "archive" | "restore") {
  const response = await fetch(`/api/dashboard/services/${id}`, {
    method: "PATCH",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ action }),
  });
  const payload: unknown = await response.json();

  if (!response.ok) {
    const error = dashboardErrorResponseSchema.safeParse(payload);

    throw new Error(error.success ? error.data.error.message : "Gagal memperbarui status layanan.");
  }

  return dashboardServiceArchiveResponseSchema.parse(payload).data;
}

export async function deleteDashboardService(id: string) {
  const response = await fetch(`/api/dashboard/services/${id}`, {
    method: "DELETE",
    credentials: "include",
  });
  const payload: unknown = await response.json();

  if (!response.ok) {
    const error = dashboardErrorResponseSchema.safeParse(payload);

    throw new Error(error.success ? error.data.error.message : "Gagal menghapus layanan.");
  }

  return dashboardServiceDeleteResponseSchema.parse(payload).data;
}

export async function createDashboardService(values: ServiceFormValues) {
  const response = await fetch("/api/dashboard/services", {
    method: "POST",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(values),
  });
  const payload: unknown = await response.json();

  if (!response.ok) {
    const error = dashboardErrorResponseSchema.safeParse(payload);

    throw new Error(error.success ? error.data.error.message : "Gagal membuat layanan.");
  }

  return dashboardServiceCreateResponseSchema.parse(payload).data;
}

export async function updateDashboardService(id: string, values: ServiceFormValues) {
  const response = await fetch(`/api/dashboard/services/${id}`, {
    method: "PUT",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(values),
  });
  const payload: unknown = await response.json();

  if (!response.ok) {
    const error = dashboardErrorResponseSchema.safeParse(payload);

    throw new Error(error.success ? error.data.error.message : "Gagal memperbarui layanan.");
  }

  return dashboardServiceUpdateResponseSchema.parse(payload).data;
}

export async function updateDashboardServiceImages(id: string, imageKeys: string[]) {
  const response = await fetch(`/api/dashboard/services/${id}/images`, {
    method: "PUT",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ imageKeys }),
  });
  const payload: unknown = await response.json();

  if (!response.ok) {
    const error = dashboardErrorResponseSchema.safeParse(payload);

    throw new Error(error.success ? error.data.error.message : "Gagal menyimpan gambar layanan.");
  }

  return dashboardServiceImagesResponseSchema.parse(payload).data;
}

export async function deleteDashboardServiceImages(id: string, imageKeys: string[]) {
  const response = await fetch(`/api/dashboard/services/${id}/images`, {
    method: "DELETE",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ imageKeys }),
  });
  const payload: unknown = await response.json();

  if (!response.ok) {
    const error = dashboardErrorResponseSchema.safeParse(payload);

    throw new Error(
      error.success ? error.data.error.message : "Gagal membersihkan gambar layanan.",
    );
  }

  return dashboardServiceImagesCleanupResponseSchema.parse(payload).data;
}
