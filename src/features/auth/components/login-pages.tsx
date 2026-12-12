import Link from "next/link";

import { DemoLoginButton } from "@/features/auth/components/demo-login-button";
import { SocialLoginButton } from "@/features/auth/components/social-login-button";

interface LoginPanelProps {
  dummyEnabled: boolean;
}

export function LoginPanel({ dummyEnabled }: LoginPanelProps) {
  return (
    <section className="mx-auto w-full max-w-md px-4 py-16">
      <div className="rounded-lg border border-line bg-field p-6">
        <h1 className="text-2xl font-semibold tracking-tight text-ink">Masuk ke Arkon</h1>
        <p className="mt-2 text-sm leading-6 text-ink-muted">
          Gunakan akun sosial untuk mengakses profil dan layanan seniman.
        </p>

        <div className="mt-6">
          <SocialLoginButton />
        </div>

        <div className="mt-6 border-t border-line pt-5">
          <p className="text-sm font-medium text-ink">Belum punya akun?</p>
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            <Link
              href="/auth/register?role=artist"
              className="rounded-md border border-line-strong bg-field px-3 py-2 text-center text-sm font-medium text-ink hover:bg-surface"
            >
              Daftar sebagai seniman
            </Link>
            <Link
              href="/auth/register?role=user"
              className="rounded-md border border-line-strong bg-field px-3 py-2 text-center text-sm font-medium text-ink hover:bg-surface"
            >
              Daftar sebagai pengguna
            </Link>
          </div>
        </div>

        {dummyEnabled ? (
          <div className="mt-6 border-t border-line pt-5">
            <p className="text-sm font-medium text-ink">Akun demo pengguna biasa</p>
            <p className="mt-1 text-xs leading-5 text-ink-subtle">
              Masuk sebagai pelanggan untuk mencoba memberi ulasan pada halaman seniman.
            </p>
            <div className="mt-3">
              <DemoLoginButton
                email="pelanggan@arkon.local"
                password="PelangganDemo123!"
                label="Masuk sebagai pengguna biasa (dummy development)"
                redirectTo="/"
              />
            </div>
          </div>
        ) : null}
      </div>

      <p className="mt-4 text-center text-xs leading-5 text-ink-subtle">
        Dengan masuk, Anda menyetujui ketentuan dan kebijakan privasi Arkon.
      </p>
    </section>
  );
}
