import { Suspense } from "react";

import { DashboardPanggung } from "@/features/artists/components/dashboard-panggung-pages";
import { requireRole } from "@/lib/auth/guards";

export const instant = false;

async function DashboardPanggungContent() {
  await requireRole("artist");

  return <DashboardPanggung />;
}

export default function DashboardPanggungPage() {
  return (
    <Suspense fallback={<p className="text-sm text-ink-subtle">Memuat halaman panggung…</p>}>
      <DashboardPanggungContent />
    </Suspense>
  );
}
