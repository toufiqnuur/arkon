import { queryOptions } from "@tanstack/react-query";

import { dashboardErrorResponseSchema } from "@/features/artists/schema/dashboard-schema";
import { dashboardReviewsResponseSchema } from "@/features/reviews/schema/dashboard-schema";

export const dashboardReviewsQueryKey = ["dashboard", "reviews"] as const;

async function fetchDashboardReviews() {
  const response = await fetch("/api/dashboard/reviews", {
    credentials: "include",
  });
  const payload: unknown = await response.json();

  if (!response.ok) {
    const error = dashboardErrorResponseSchema.safeParse(payload);

    throw new Error(error.success ? error.data.error.message : "Gagal memuat data ulasan.");
  }

  return dashboardReviewsResponseSchema.parse(payload).data;
}

export const dashboardReviewsQueryOptions = queryOptions({
  queryKey: dashboardReviewsQueryKey,
  queryFn: fetchDashboardReviews,
  staleTime: 30_000,
  refetchOnWindowFocus: false,
});
