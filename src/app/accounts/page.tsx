import { Suspense } from "react";

import { AccountProfile } from "@/features/auth/components/account-profile-pages";
import { requireRole } from "@/lib/auth/guards";

export const instant = false;

async function AccountProfileContent() {
  await requireRole("user");

  return <AccountProfile />;
}

export default function AccountsPage() {
  return (
    <Suspense fallback={<p className="text-sm text-ink-muted">Memuat profil…</p>}>
      <AccountProfileContent />
    </Suspense>
  );
}
