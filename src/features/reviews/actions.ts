"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import {
  createPublicReview,
  PublicReviewConflictError,
  PublicReviewNotFoundError,
  ReviewForbiddenError,
  replyToReview,
} from "@/features/reviews/lib/service";
import { createPublicReviewSchema, replyReviewSchema } from "@/features/reviews/schema/schema";
import { getSession } from "@/lib/auth/guards";

export interface ReviewActionState {
  ok: boolean;
  message: string;
  fields?: Record<string, string>;
}

function flattenFieldErrors(error: z.ZodError) {
  const fieldErrors = z.flattenError(error).fieldErrors as Record<string, string[] | undefined>;

  return Object.fromEntries(
    Object.entries(fieldErrors).map(([field, messages]) => [
      field,
      messages?.[0] ?? "Data tidak valid.",
    ]),
  );
}

export async function createPublicReviewAction(
  _previousState: ReviewActionState,
  formData: FormData,
): Promise<ReviewActionState> {
  const session = await getSession();

  if (!session) {
    return {
      ok: false,
      message: "Silakan masuk untuk menulis ulasan.",
    };
  }

  const artistPageId = formData.get("artistPageId");
  const parsed = createPublicReviewSchema.safeParse({
    rating: Number(formData.get("rating")),
    comment: formData.get("comment"),
  });

  if (!parsed.success) {
    return {
      ok: false,
      message: "Periksa kembali ulasan Anda.",
      fields: flattenFieldErrors(parsed.error),
    };
  }

  if (typeof artistPageId !== "string" || !z.uuid().safeParse(artistPageId).success) {
    return {
      ok: false,
      message: "Halaman seniman tidak valid.",
    };
  }

  try {
    await createPublicReview(session.user.id, artistPageId, parsed.data);

    revalidatePath("/seniman/[slug]", "page");

    return {
      ok: true,
      message: "Ulasan Anda berhasil dikirim.",
    };
  } catch (error) {
    if (error instanceof PublicReviewConflictError) {
      return {
        ok: false,
        message: error.message,
      };
    }

    if (error instanceof PublicReviewNotFoundError) {
      return {
        ok: false,
        message: error.message,
      };
    }

    console.error("Gagal menyimpan ulasan", error);

    return {
      ok: false,
      message: "Gagal menyimpan ulasan. Silakan coba lagi.",
    };
  }
}

export async function replyReviewAction(
  _previousState: ReviewActionState,
  formData: FormData,
): Promise<ReviewActionState> {
  const session = await getSession();

  if (!session) {
    return {
      ok: false,
      message: "Silakan masuk untuk membalas ulasan.",
    };
  }

  const reviewId = formData.get("reviewId");
  const parsed = replyReviewSchema.safeParse({
    reply: formData.get("reply"),
  });

  if (!parsed.success) {
    return {
      ok: false,
      message: "Periksa kembali balasan Anda.",
      fields: flattenFieldErrors(parsed.error),
    };
  }

  if (typeof reviewId !== "string" || !z.uuid().safeParse(reviewId).success) {
    return {
      ok: false,
      message: "Ulasan tidak valid.",
    };
  }

  try {
    await replyToReview(session.user.id, reviewId, parsed.data.reply);

    revalidatePath("/seniman/[slug]", "page");

    return {
      ok: true,
      message: parsed.data.reply ? "Balasan berhasil disimpan." : "Balasan berhasil dihapus.",
    };
  } catch (error) {
    if (error instanceof ReviewForbiddenError) {
      return {
        ok: false,
        message: error.message,
      };
    }

    if (error instanceof PublicReviewNotFoundError) {
      return {
        ok: false,
        message: error.message,
      };
    }

    console.error("Gagal menyimpan balasan ulasan", error);

    return {
      ok: false,
      message: "Gagal menyimpan balasan. Silakan coba lagi.",
    };
  }
}
