"use client";

import Link from "next/link";
import { useActionState, useState } from "react";

import { createPublicReviewAction, type ReviewActionState } from "@/features/reviews/actions";

interface ReviewFormProps {
  artistPageId: string;
  artistName: string;
  viewer: { name: string } | null;
  hasReviewed: boolean;
}

const initialState: ReviewActionState = { ok: false, message: "" };
const ratingValues = [1, 2, 3, 4, 5];

export function ReviewForm({ artistPageId, artistName, viewer, hasReviewed }: ReviewFormProps) {
  const [state, formAction, isPending] = useActionState(createPublicReviewAction, initialState);
  const [rating, setRating] = useState(5);

  if (!viewer) {
    return (
      <div className="rounded-xl border border-line bg-surface p-6 sm:p-7">
        <h3 className="font-serif text-[22px] font-medium text-ink">Tulis ulasan</h3>
        <p className="mt-2 text-sm leading-6 text-ink-subtle">
          Masuk untuk menulis ulasan untuk {artistName}. Satu pengguna hanya dapat menulis satu
          ulasan per halaman.
        </p>
        <Link
          href="/auth/login"
          className="mt-5 inline-flex min-h-11 items-center justify-center rounded-pill bg-accent px-5 text-sm font-semibold text-accent-contrast transition hover:bg-accent-hover"
        >
          Masuk untuk menulis ulasan
        </Link>
      </div>
    );
  }

  if (hasReviewed) {
    return (
      <div className="rounded-xl border border-line bg-surface p-6 sm:p-7">
        <h3 className="font-serif text-[22px] font-medium text-ink">Ulasan Anda</h3>
        <p className="mt-2 text-sm leading-6 text-ink-subtle">
          Anda sudah menulis ulasan untuk {artistName}. Satu pengguna hanya dapat menulis satu
          ulasan per halaman.
        </p>
      </div>
    );
  }

  return (
    <form
      action={formAction}
      className="rounded-xl border border-line bg-surface p-6 sm:p-7"
      aria-label="Tulis ulasan"
    >
      <h3 className="font-serif text-[22px] font-medium text-ink">Tulis ulasan</h3>

      <input type="hidden" name="artistPageId" value={artistPageId} />

      <fieldset className="mt-5">
        <legend className="font-mono text-xs tracking-[0.05em] text-ink-subtle uppercase">
          Penilaian Anda
        </legend>
        <div className="mt-2 flex gap-1.5">
          {ratingValues.map((value) => (
            <div key={value}>
              <input
                type="radio"
                id={`rating-${value}`}
                name="rating"
                value={value}
                checked={rating === value}
                onChange={() => setRating(value)}
                className="peer sr-only"
              />
              <label
                htmlFor={`rating-${value}`}
                className={`flex size-11 cursor-pointer items-center justify-center rounded-full border bg-field text-xl leading-none transition peer-focus-visible:ring-2 peer-focus-visible:ring-rating peer-focus-visible:ring-offset-2 ${
                  value <= rating
                    ? "border-rating bg-canvas text-rating"
                    : "border-line-strong text-rating-empty hover:border-rating"
                }`}
              >
                <span aria-hidden="true">★</span>
                <span className="sr-only">{value} dari 5 bintang</span>
              </label>
            </div>
          ))}
        </div>
        {state.fields?.rating ? (
          <p className="mt-1.5 text-xs text-accent">{state.fields.rating}</p>
        ) : null}
      </fieldset>

      <label
        className="mt-5 block font-mono text-xs tracking-[0.05em] text-ink-subtle uppercase"
        htmlFor="review-comment"
      >
        Ulasan
      </label>
      <textarea
        id="review-comment"
        name="comment"
        rows={4}
        maxLength={1000}
        aria-invalid={state.fields?.comment ? "true" : undefined}
        className="mt-2 w-full resize-y rounded-md border border-line-strong bg-field px-3.5 py-3 text-[15px] leading-6 text-ink transition outline-none focus:border-inverse focus:ring-2 focus:ring-track"
        placeholder="Ceritakan pengalaman Anda dengan layanan seniman ini."
      />
      {state.fields?.comment ? (
        <p className="mt-1.5 text-xs text-accent">{state.fields.comment}</p>
      ) : null}

      {state.message ? (
        <p
          role="status"
          className={`mt-3 rounded-md px-3.5 py-2.5 text-sm ${
            state.ok ? "bg-track text-feature" : "bg-track text-accent"
          }`}
        >
          {state.message}
        </p>
      ) : null}

      <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
        <p className="text-sm text-ink-subtle">Ulasan ditampilkan atas nama {viewer.name}.</p>
        <button
          type="submit"
          disabled={isPending}
          aria-busy={isPending}
          className="inline-flex min-h-11 items-center justify-center rounded-pill bg-accent px-6 font-semibold text-accent-contrast transition hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isPending ? "Mengirim..." : "Kirim ulasan"}
        </button>
      </div>
    </form>
  );
}
