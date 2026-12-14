"use client";

import { useActionState, useState } from "react";

import { type ReviewActionState, replyReviewAction } from "@/features/reviews/actions";

interface ReviewReplyFormProps {
  reviewId: string;
  existingReply: string | null;
}

const initialState: ReviewActionState = { ok: false, message: "" };

export function ReviewReplyForm({ reviewId, existingReply }: ReviewReplyFormProps) {
  const [isEditing, setIsEditing] = useState(false);

  const [state, formAction, isPending] = useActionState(
    async (previousState: ReviewActionState, formData: FormData) => {
      const result = await replyReviewAction(previousState, formData);

      if (result.ok) {
        setIsEditing(false);
      }

      return result;
    },
    initialState,
  );

  if (!isEditing) {
    return (
      <div className="mt-3">
        <button
          type="button"
          onClick={() => setIsEditing(true)}
          className="rounded-pill px-1 py-2 font-mono text-xs tracking-[0.04em] text-ink-muted uppercase transition hover:text-ink"
        >
          {existingReply ? "Edit balasan · tampilan pemilik" : "Balas ulasan · tampilan pemilik"}
        </button>
      </div>
    );
  }

  return (
    <div className="mt-3 rounded-[18px] bg-canvas p-4">
      <form action={formAction} aria-label="Balas ulasan">
        <input type="hidden" name="reviewId" value={reviewId} />

        <label
          className="font-mono text-xs tracking-wider text-ink-subtle uppercase"
          htmlFor={`reply-${reviewId}`}
        >
          Balasan Anda
        </label>
        <textarea
          id={`reply-${reviewId}`}
          name="reply"
          rows={3}
          maxLength={1000}
          defaultValue={existingReply ?? ""}
          aria-invalid={state.fields?.reply ? "true" : undefined}
          className="mt-2 w-full resize-y rounded-md border border-line-strong bg-field px-3.5 py-3 text-[15px] leading-6 text-ink transition outline-none focus:border-inverse focus:ring-2 focus:ring-track"
          placeholder="Tulis balasan Anda untuk ulasan ini."
        />
        {state.fields?.reply ? (
          <p className="mt-1.5 text-xs text-accent">{state.fields.reply}</p>
        ) : null}

        {state.message ? (
          <p
            role="status"
            className={`mt-2 rounded-md px-3.5 py-2 text-xs ${
              state.ok ? "bg-track text-feature" : "bg-track text-accent"
            }`}
          >
            {state.message}
          </p>
        ) : null}

        <div className="mt-3 flex flex-wrap items-center gap-2">
          <button
            type="submit"
            disabled={isPending}
            aria-busy={isPending}
            className="inline-flex min-h-10 items-center justify-center rounded-pill bg-accent px-5 text-sm font-semibold text-accent-contrast transition hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isPending ? "Menyimpan..." : "Kirim balasan"}
          </button>
          <button
            type="button"
            onClick={() => setIsEditing(false)}
            disabled={isPending}
            className="rounded-pill px-3 py-2 text-sm font-medium text-ink-muted transition hover:text-ink disabled:opacity-50"
          >
            Batal
          </button>
        </div>
      </form>

      {existingReply ? (
        <form action={formAction} className="mt-2">
          <input type="hidden" name="reviewId" value={reviewId} />
          <input type="hidden" name="reply" value="" />
          <button
            type="submit"
            disabled={isPending}
            className="rounded-pill px-2 py-2 text-xs font-medium text-accent transition hover:text-ink disabled:opacity-50"
          >
            Hapus balasan
          </button>
        </form>
      ) : null}
    </div>
  );
}
