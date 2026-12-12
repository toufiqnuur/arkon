import { Suspense } from "react";

import { DashboardReviews } from "@/features/reviews/components/dashboard-reviews-pages";
import { requireRole } from "@/lib/auth/guards";

export const instant = false;

async function DashboardReviewsContent() {
  await requireRole("artist");

  return <DashboardReviews />;
}

export default function DashboardReviewsPage() {
  return (
    <Suspense fallback={<p className="text-sm text-ink-subtle">Memuat ulasan…</p>}>
      <DashboardReviewsContent />
    </Suspense>
  );
}
