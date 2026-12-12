import { Suspense } from "react";

import { AccountReviews } from "@/features/reviews/components/account-reviews-pages";
import { requireRole } from "@/lib/auth/guards";

export const instant = false;

async function AccountReviewsContent() {
  await requireRole("user");

  return <AccountReviews />;
}

export default function AccountReviewsPage() {
  return (
    <Suspense fallback={<p className="text-sm text-ink-muted">Memuat ulasan…</p>}>
      <AccountReviewsContent />
    </Suspense>
  );
}
