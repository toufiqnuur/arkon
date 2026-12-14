"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useState } from "react";

import { Avatar } from "@/components/ui/avatar";
import { ProfileForm } from "@/features/auth/components/profile-form";
import { dashboardProfileQueryOptions } from "@/features/auth/queries/dashboard-queries";
import { formatDate } from "@/lib/utils/format-date";
import { getInitials } from "@/lib/utils/get-initials";

function DashboardProfileSkeleton() {
  return (
    <div role="status" aria-busy="true" aria-label="Memuat profil" className="space-y-6">
      <div className="h-8 w-40 animate-pulse rounded bg-line" />
      <div className="h-56 animate-pulse rounded-xl bg-line" />
      <div className="h-40 animate-pulse rounded-xl bg-line" />
    </div>
  );
}

function providerLabel(provider: string) {
  if (provider === "credential") {
    return "Email dan password";
  }

  if (provider === "google") {
    return "Google";
  }

  return provider;
}

export function DashboardProfile() {
  const [mode, setMode] = useState<"view" | "edit">("view");
  const { data: profile, isError, isPending, refetch } = useQuery(dashboardProfileQueryOptions);

  if (isPending) {
    return <DashboardProfileSkeleton />;
  }

  if (isError || !profile) {
    return (
      <div className="rounded-xl border border-line-strong bg-track p-5">
        <h1 className="font-semibold text-accent">Profil gagal dimuat</h1>
        <p className="mt-1 text-sm text-accent">
          Terjadi masalah saat mengambil data profil. Silakan coba lagi.
        </p>
        <button
          type="button"
          onClick={() => refetch()}
          className="mt-4 rounded-lg bg-accent px-3 py-2 text-sm font-medium text-ink-inverse"
        >
          Coba lagi
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-sm text-ink-subtle">Akun seniman</p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-ink">Profiles</h1>
          <p className="mt-1 text-sm text-ink-subtle">
            Kelola identitas akun yang digunakan untuk masuk ke Arkon.
          </p>
        </div>

        <div className="flex w-fit rounded-lg border border-line bg-field p-1 max-sm:ml-auto">
          <button
            type="button"
            onClick={() => setMode("view")}
            aria-pressed={mode === "view"}
            className="rounded-md px-3 py-1.5 text-sm font-medium text-ink-muted aria-pressed:bg-inverse aria-pressed:text-ink-inverse"
          >
            View
          </button>
          <button
            type="button"
            onClick={() => setMode("edit")}
            aria-pressed={mode === "edit"}
            className="rounded-md px-3 py-1.5 text-sm font-medium text-ink-muted aria-pressed:bg-inverse aria-pressed:text-ink-inverse"
          >
            Edit
          </button>
        </div>
      </header>

      {mode === "edit" ? (
        <ProfileForm profile={profile} onCancel={() => setMode("view")} />
      ) : (
        <>
          <section className="rounded-xl border border-line bg-field p-5">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
              <Avatar.Root className="inline-flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-full bg-track text-lg font-semibold text-ink-muted">
                {profile.user.image ? (
                  <Avatar.Image
                    src={profile.user.image}
                    alt=""
                    width={64}
                    height={64}
                    className="size-full object-cover"
                  />
                ) : null}
                <Avatar.Fallback className="flex size-full items-center justify-center">
                  {getInitials(profile.user.name)}
                </Avatar.Fallback>
              </Avatar.Root>

              <div className="min-w-0">
                <h2 className="truncate text-xl font-semibold text-ink">{profile.user.name}</h2>
                <p className="mt-1 truncate text-sm text-ink-subtle">{profile.user.email}</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  <span className="rounded-full bg-track px-2.5 py-1 text-xs font-medium text-ink-muted">
                    Seniman
                  </span>
                  <span
                    className={
                      profile.user.emailVerified
                        ? "rounded-full bg-track px-2.5 py-1 text-xs font-medium text-feature"
                        : "rounded-full bg-track px-2.5 py-1 text-xs font-medium text-rating"
                    }
                  >
                    {profile.user.emailVerified
                      ? "Email terverifikasi"
                      : "Email belum diverifikasi"}
                  </span>
                </div>
              </div>
            </div>

            <dl className="mt-6 grid gap-4 border-t border-line pt-5 sm:grid-cols-2">
              <div>
                <dt className="text-xs text-ink-subtle">Bergabung</dt>
                <dd className="mt-1 text-sm text-ink">{formatDate(profile.user.createdAt)}</dd>
              </div>
              <div>
                <dt className="text-xs text-ink-subtle">Metode login</dt>
                <dd className="mt-1 text-sm text-ink">
                  {profile.providers.length > 0
                    ? profile.providers.map(providerLabel).join(", ")
                    : "Belum terhubung"}
                </dd>
              </div>
            </dl>
          </section>

          <section className="rounded-xl border border-line bg-field p-5">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="font-semibold text-ink">Halaman artist</h2>
                {profile.artistPage ? (
                  <p className="mt-1 text-sm text-ink-subtle">
                    {profile.artistPage.displayName} ·{" "}
                    {profile.artistPage.isPublished
                      ? "Sudah dipublikasikan"
                      : "Belum dipublikasikan"}
                  </p>
                ) : (
                  <p className="mt-1 text-sm text-ink-subtle">
                    Anda belum membuat halaman artist publik.
                  </p>
                )}
              </div>

              <div className="flex flex-wrap gap-3">
                <Link
                  href="/dashboard/panggung"
                  className="rounded-lg border border-line-strong px-3 py-2 text-sm font-medium text-ink-muted hover:bg-surface"
                >
                  Kelola halaman artist
                </Link>
                {profile.artistPage?.isPublished ? (
                  <Link
                    href={`/seniman/${profile.artistPage.slug}`}
                    className="rounded-lg bg-inverse px-3 py-2 text-sm font-medium text-ink-inverse hover:bg-inverse"
                  >
                    Lihat halaman publik
                  </Link>
                ) : null}
              </div>
            </div>
          </section>
        </>
      )}
    </div>
  );
}
