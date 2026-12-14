"use client";

import { useQuery } from "@tanstack/react-query";

import { dashboardOverviewQueryOptions } from "@/features/artists/queries/dashboard-queries";
import { formatDate } from "@/lib/utils/format-date";
import { formatPriceRange } from "@/lib/utils/format-price";

interface DashboardOverviewProps {
  viewerName: string;
}

interface SummaryCardProps {
  label: string;
  value: number;
}

function SummaryCard({ label, value }: SummaryCardProps) {
  return (
    <div className="rounded-xl border border-line bg-field p-5">
      <p className="text-sm text-ink-subtle">{label}</p>
      <p className="mt-2 text-3xl font-semibold text-ink">{value}</p>
    </div>
  );
}

function DashboardOverviewSkeleton() {
  return (
    <div role="status" aria-busy="true" aria-label="Memuat dashboard" className="space-y-6">
      <div className="h-8 w-40 animate-pulse rounded bg-line" />
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="h-28 animate-pulse rounded-xl bg-line" />
        <div className="h-28 animate-pulse rounded-xl bg-line" />
      </div>
      <div className="space-y-3 rounded-xl border border-line bg-field p-5">
        <div className="h-6 w-44 animate-pulse rounded bg-line" />
        <div className="h-12 animate-pulse rounded bg-track" />
        <div className="h-12 animate-pulse rounded bg-track" />
      </div>
    </div>
  );
}

export function DashboardOverview({ viewerName }: DashboardOverviewProps) {
  const { data, isError, isPending, refetch } = useQuery(dashboardOverviewQueryOptions);

  if (isPending) {
    return <DashboardOverviewSkeleton />;
  }

  if (isError || !data) {
    return (
      <div className="rounded-xl border border-line-strong bg-track p-5">
        <h1 className="font-semibold text-accent">Dashboard gagal dimuat</h1>
        <p className="mt-1 text-sm text-accent">
          Terjadi masalah saat mengambil data. Silakan coba lagi.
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
      <header>
        <p className="text-sm text-ink-subtle">Halo, {viewerName}</p>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight text-ink">Overview</h1>
        <p className="mt-1 text-sm text-ink-subtle">
          Ringkasan aktivitas halaman dan layanan Anda.
        </p>
      </header>

      {data.artist === null ? (
        <div className="rounded-xl border border-line-strong bg-track p-5">
          <h2 className="font-semibold text-rating">Profil artist belum dibuat</h2>
          <p className="mt-1 text-sm text-rating">
            Buat halaman artist terlebih dahulu agar layanan dan ulasan dapat ditampilkan.
          </p>
        </div>
      ) : null}

      <section aria-label="Ringkasan jumlah" className="grid gap-4 sm:grid-cols-2">
        <SummaryCard label="Layanan aktif" value={data.totals.activeServices} />
        <SummaryCard label="Total ulasan" value={data.totals.reviews} />
      </section>

      <section className="rounded-xl border border-line bg-field">
        <div className="border-b border-line px-5 py-4">
          <h2 className="font-semibold text-ink">Layanan terbaru</h2>
          <p className="mt-0.5 text-sm text-ink-subtle">
            Lima layanan terakhir yang belum diarsipkan.
          </p>
        </div>

        {data.latestServices.length === 0 ? (
          <p className="px-5 py-8 text-center text-sm text-ink-subtle">
            Belum ada layanan untuk ditampilkan.
          </p>
        ) : (
          <ul className="divide-y divide-line">
            {data.latestServices.map((service) => (
              <li
                key={service.id}
                className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="truncate font-medium text-ink">{service.title}</p>
                    <span
                      className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                        service.status === "active"
                          ? "bg-track text-feature"
                          : "bg-track text-rating"
                      }`}
                    >
                      {service.status === "active" ? "Aktif" : "Draft"}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-ink-subtle">
                    Diperbarui {formatDate(service.updatedAt)}
                  </p>
                </div>

                <p className="shrink-0 text-sm font-medium text-ink-muted">
                  {formatPriceRange(service)}
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
