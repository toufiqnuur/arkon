"use client";

import { useQuery } from "@tanstack/react-query";

import { dashboardReviewsQueryOptions } from "@/features/reviews/queries/dashboard-queries";
import { formatDate } from "@/lib/utils/format-date";
import { getInitials } from "@/lib/utils/get-initials";

interface RatingStarsProps {
  rating: number;
  compact?: boolean;
}

function RatingStars({ rating, compact = false }: RatingStarsProps) {
  return (
    <span
      role="img"
      aria-label={`${rating} dari 5 bintang`}
      className={compact ? "text-xs" : "text-sm"}
    >
      <span aria-hidden="true" className="text-rating">
        {"★".repeat(rating)}
      </span>
      <span aria-hidden="true" className="text-rating-empty">
        {"★".repeat(5 - rating)}
      </span>
    </span>
  );
}

function SummaryCard({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded-xl border border-line bg-field p-5">
      <p className="text-sm text-ink-subtle">{label}</p>
      <p className="mt-2 text-3xl font-semibold text-ink">{value}</p>
    </div>
  );
}

function DashboardReviewsSkeleton() {
  return (
    <div role="status" aria-busy="true" aria-label="Memuat ulasan" className="space-y-6">
      <div className="h-8 w-40 animate-pulse rounded bg-line" />
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="h-28 animate-pulse rounded-xl bg-line" />
        <div className="h-28 animate-pulse rounded-xl bg-line" />
        <div className="h-28 animate-pulse rounded-xl bg-line" />
      </div>
      <div className="h-72 animate-pulse rounded-xl bg-line" />
    </div>
  );
}

export function DashboardReviews() {
  const { data, isError, isPending, refetch } = useQuery(dashboardReviewsQueryOptions);

  if (isPending) {
    return <DashboardReviewsSkeleton />;
  }

  if (isError || !data) {
    return (
      <div className="rounded-xl border border-line-strong bg-track p-5">
        <h1 className="font-semibold text-accent">Ulasan gagal dimuat</h1>
        <p className="mt-1 text-sm text-accent">
          Terjadi masalah saat mengambil data ulasan. Silakan coba lagi.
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

  const distribution = data.summary.distribution;
  const distributionRows = [
    { rating: 5, count: distribution.five },
    { rating: 4, count: distribution.four },
    { rating: 3, count: distribution.three },
    { rating: 2, count: distribution.two },
    { rating: 1, count: distribution.one },
  ];

  return (
    <div className="space-y-6">
      <header>
        <p className="text-sm text-ink-subtle">Ulasan dari pengguna</p>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight text-ink">Ulasan</h1>
        <p className="mt-1 text-sm text-ink-subtle">
          Pantau penilaian dan komentar untuk halaman artist Anda.
        </p>
      </header>

      {data.artist === null ? (
        <div className="rounded-xl border border-line-strong bg-track p-5">
          <h2 className="font-semibold text-rating">Profil artist belum dibuat</h2>
          <p className="mt-1 text-sm text-rating">
            Buat halaman artist terlebih dahulu agar ulasan dapat ditampilkan.
          </p>
        </div>
      ) : (
        <>
          <section aria-label="Ringkasan ulasan" className="grid gap-4 sm:grid-cols-3">
            <SummaryCard label="Total ulasan" value={data.summary.total} />
            <SummaryCard
              label="Rating rata-rata"
              value={data.summary.averageRating?.toFixed(1) ?? "—"}
            />
            <SummaryCard label="Ulasan berkomentar" value={data.summary.withComment} />
          </section>

          <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_18rem]">
            <section className="rounded-xl border border-line bg-field">
              <div className="border-b border-line px-5 py-4">
                <h2 className="font-semibold text-ink">Semua ulasan</h2>
                <p className="mt-0.5 text-sm text-ink-subtle">
                  Ulasan terbaru untuk {data.artist.displayName}.
                </p>
              </div>

              {data.reviews.length === 0 ? (
                <p className="px-5 py-10 text-center text-sm text-ink-subtle">
                  Belum ada ulasan untuk halaman ini.
                </p>
              ) : (
                <ul className="divide-y divide-line">
                  {data.reviews.map((review) => (
                    <li key={review.id} className="px-5 py-5">
                      <article>
                        <div className="flex items-start gap-3">
                          <div
                            className="flex size-9 shrink-0 items-center justify-center rounded-full bg-track text-xs font-semibold text-ink-muted"
                            aria-hidden="true"
                          >
                            {getInitials(review.reviewerName)}
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
                              <div>
                                <p className="text-sm font-medium text-ink">
                                  {review.reviewerName}
                                </p>
                                <p className="mt-0.5 text-xs text-ink-subtle">
                                  {formatDate(review.createdAt)}
                                </p>
                              </div>
                              <RatingStars rating={review.rating} compact />
                            </div>

                            {review.comment ? (
                              <p className="mt-3 text-sm leading-6 whitespace-pre-line text-ink-muted">
                                {review.comment}
                              </p>
                            ) : (
                              <p className="mt-3 text-sm text-ink-subtle italic">Tanpa komentar.</p>
                            )}
                          </div>
                        </div>
                      </article>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <aside className="h-fit rounded-xl border border-line bg-field p-5">
              <h2 className="font-semibold text-ink">Distribusi rating</h2>
              <p className="mt-1 text-sm text-ink-subtle">Jumlah ulasan per bintang.</p>

              <div className="mt-5 space-y-4">
                {distributionRows.map((row) => {
                  const percentage =
                    data.summary.total > 0 ? (row.count / data.summary.total) * 100 : 0;

                  return (
                    <div key={row.rating}>
                      <div className="flex items-center justify-between text-xs text-ink-subtle">
                        <span>{row.rating} bintang</span>
                        <span>{row.count}</span>
                      </div>
                      <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-track">
                        <div
                          className="h-full rounded-full bg-rating"
                          style={{ width: `${percentage}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </aside>
          </div>
        </>
      )}
    </div>
  );
}
