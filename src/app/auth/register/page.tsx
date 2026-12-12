import type { Metadata } from "next";
import { Suspense } from "react";

import { RegisterPanel } from "@/features/auth/components/register-pages";

export const metadata: Metadata = {
  title: "Daftar",
  description: "Daftar ke Arkon sebagai seniman atau pengguna.",
};

function RegisterPanelFallback() {
  return (
    <section className="mx-auto w-full max-w-md px-4 py-16" aria-busy="true">
      <div className="rounded-lg border border-line bg-field p-6">
        <p className="text-sm text-ink-subtle">Memuat pilihan jenis akun...</p>
      </div>
    </section>
  );
}

export default function RegisterPage() {
  return (
    <Suspense fallback={<RegisterPanelFallback />}>
      <RegisterPanel />
    </Suspense>
  );
}
