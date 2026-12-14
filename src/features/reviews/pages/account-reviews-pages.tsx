"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";

import { accountReviewsQueryOptions } from "@/features/reviews/queries/account-queries";
import { formatDate } from "@/lib/utils/format-date";

function RatingStars({ rating }: { rating: number }) {
  return (
    <span role="img" aria-label={`${rating} dari 5 bintang`} className="text-sm">
      <span aria-hidden="true" className="text-rating">
        {"★".repeat(rating)}
      </span>
      <span aria-hidden="true" className="text-line">
        {"★".repeat(5 - rating)}
      </span>
    </span>
  );
}

function AccountReviewsSkeleton() {
  return (
    <div role="status" aria-busy="true" aria-label="Memuat ulasan" className="space-y-6">
      <div className="h-8 w-40 animate-pulse rounded bg-line" />
      <div className="h-72 animate-pulse rounded-xl bg-line" />
    </div>
  );
}

export function AccountReviews() {
  const { data, isError, isPending, refetch } = useQuery(accountReviewsQueryOptions);

  if (isPending) {
    return <AccountReviewsSkeleton />;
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
          className="mt-4 rounded-lg bg-accent px-3 py-2 text-sm font-medium text-surface hover:opacity-90"
        >
          Coba lagi
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <header>
        <p className="text-sm text-accent">Ulasan Anda</p>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight text-ink">Ulasan</h1>
        <p className="mt-1 text-sm text-ink-muted">
          Riwayat ulasan yang Anda tulis pada halaman seniman, beserta balasan dari seniman.
        </p>
      </header>

      {data.reviews.length === 0 ? (
        <div className="rounded-xl border border-dashed border-line-strong bg-surface px-6 py-12 text-center">
          <p className="font-medium text-ink">Belum ada ulasan</p>
          <p className="mt-1 text-sm text-ink-muted">Ulasan yang Anda tulis akan tampil di sini.</p>
          <Link
            href="/explore"
            className="mt-4 inline-block rounded-md bg-accent px-4 py-2 text-sm font-medium text-surface hover:bg-accent-hover"
          >
            Jelajahi seniman
          </Link>
        </div>
      ) : (
        <section className="rounded-xl border border-line bg-surface">
          <div className="border-b border-line px-5 py-4">
            <h2 className="font-semibold text-ink">Semua ulasan</h2>
            <p className="mt-0.5 text-sm text-ink-muted">
              {data.reviews.length} ulasan ditulis pada halaman seniman.
            </p>
          </div>

          <ul className="divide-y divide-line">
            {data.reviews.map((review) => (
              <li key={review.id} className="px-5 py-5">
                <article>
                  <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <Link
                        href={`/seniman/${review.artist.slug}`}
                        className="text-sm font-medium text-ink hover:underline"
                      >
                        {review.artist.displayName}
                      </Link>
                      <p className="mt-0.5 text-xs text-ink-muted">
                        {formatDate(review.createdAt)}
                      </p>
                    </div>
                    <RatingStars rating={review.rating} />
                  </div>

                  {review.comment ? (
                    <p className="mt-3 text-sm leading-6 whitespace-pre-line text-ink-muted">
                      {review.comment}
                    </p>
                  ) : (
                    <p className="mt-3 text-sm text-ink-muted italic">Tanpa komentar.</p>
                  )}

                  {review.reply ? (
                    <div className="mt-4 rounded-lg border border-line bg-track p-4">
                      <p className="text-xs font-semibold tracking-wide text-ink-muted uppercase">
                        Balasan {review.artist.displayName}
                      </p>
                      <p className="mt-1.5 text-sm leading-6 whitespace-pre-line text-ink-muted">
                        {review.reply}
                      </p>
                      {review.repliedAt ? (
                        <p className="mt-2 text-xs text-ink-muted">
                          {formatDate(review.repliedAt)}
                        </p>
                      ) : null}
                    </div>
                  ) : null}
                </article>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
