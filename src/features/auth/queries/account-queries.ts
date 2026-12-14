import { queryOptions } from "@tanstack/react-query";
import type { AccountProfile } from "@/features/auth/schema";
import { accountProfileResponseSchema } from "@/features/auth/schema";

export const accountProfileQueryKey = ["accounts", "profile"] as const;

async function fetchAccountProfile(): Promise<AccountProfile> {
  const response = await fetch("/api/accounts/profile", {
    credentials: "include",
  });

  const payload: unknown = await response.json();

  if (!response.ok) {
    throw new Error("Gagal memuat data profil.");
  }

  return accountProfileResponseSchema.parse(payload).data;
}

export const accountProfileQueryOptions = queryOptions({
  queryKey: accountProfileQueryKey,
  queryFn: fetchAccountProfile,
  staleTime: 30_000,
  refetchOnWindowFocus: false,
});
