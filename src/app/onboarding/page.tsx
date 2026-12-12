import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";

import { OnboardingPanel } from "@/features/auth/components/onboarding-pages";
import { requireSession } from "@/lib/auth/guards";

export const metadata: Metadata = {
  title: "Pilih Jenis Akun",
  description: "Pilih jenis akun setelah berhasil mendaftar di Arkon.",
};

function OnboardingPanelFallback() {
  return (
    <section className="mx-auto w-full max-w-md px-4 py-16" aria-busy="true">
      <div className="rounded-lg border border-line bg-field p-6">
        <p className="text-sm text-ink-subtle">Memuat pilihan jenis akun...</p>
      </div>
    </section>
  );
}

async function OnboardingPageContent() {
  const session = await requireSession();

  if (session.user.role) {
    redirect(session.user.role === "artist" ? "/dashboard/panggung" : "/explore");
  }

  return <OnboardingPanel />;
}

export default function OnboardingPage() {
  return (
    <Suspense fallback={<OnboardingPanelFallback />}>
      <OnboardingPageContent />
    </Suspense>
  );
}
