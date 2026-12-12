import { Suspense } from "react";

import { DashboardOverview } from "@/features/artists/components/dashboard-overview-pages";
import { requireRole } from "@/lib/auth/guards";

export const instant = false;

async function DashboardContent() {
  const session = await requireRole("artist");

  return <DashboardOverview viewerName={session.user.name} />;
}

export default function DashboardPage() {
  return (
    <Suspense fallback={<p className="text-sm text-ink-subtle">Memuat dashboard…</p>}>
      <DashboardContent />
    </Suspense>
  );
}
