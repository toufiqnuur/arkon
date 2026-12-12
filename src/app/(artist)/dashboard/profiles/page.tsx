import { Suspense } from "react";

import { DashboardProfile } from "@/features/auth/components/dashboard-profile-pages";
import { requireRole } from "@/lib/auth/guards";

export const instant = false;

async function DashboardProfileContent() {
  await requireRole("artist");

  return <DashboardProfile />;
}

export default function DashboardProfilesPage() {
  return (
    <Suspense fallback={<p className="text-sm text-ink-subtle">Memuat profil…</p>}>
      <DashboardProfileContent />
    </Suspense>
  );
}
