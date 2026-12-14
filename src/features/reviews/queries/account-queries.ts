import { queryOptions } from "@tanstack/react-query";

import { dashboardErrorResponseSchema } from "@/features/artists/schema/dashboard-schema";
import type { AccountReviewsData } from "@/features/reviews/schema/account-schema";
import { accountReviewsResponseSchema } from "@/features/reviews/schema/account-schema";

export const accountReviewsQueryKey = ["accounts", "reviews"] as const;

async function fetchAccountReviews(): Promise<AccountReviewsData> {
  const response = await fetch("/api/accounts/reviews", {
    credentials: "include",
  });
  const payload: unknown = await response.json();

  if (!response.ok) {
    const error = dashboardErrorResponseSchema.safeParse(payload);

    throw new Error(error.success ? error.data.error.message : "Gagal memuat data ulasan.");
  }

  return accountReviewsResponseSchema.parse(payload).data;
}

export const accountReviewsQueryOptions = queryOptions({
  queryKey: accountReviewsQueryKey,
  queryFn: fetchAccountReviews,
  staleTime: 30_000,
  refetchOnWindowFocus: false,
});
