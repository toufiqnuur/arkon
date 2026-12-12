import { Suspense } from "react";

import { DashboardServices } from "@/features/services/components/dashboard-services-pages";
import { requireRole } from "@/lib/auth/guards";

export const instant = false;

async function DashboardServicesContent() {
  await requireRole("artist");

  return <DashboardServices />;
}

export default function DashboardServicesPage() {
  return (
    <Suspense fallback={<p className="text-sm text-ink-subtle">Memuat layanan…</p>}>
      <DashboardServicesContent />
    </Suspense>
  );
}
