import Link from "next/link";

import { SocialLoginButton } from "@/features/auth/components/social-login-button";

export function RegisterPanel() {
  return (
    <section className="mx-auto w-full max-w-md px-4 py-16">
      <div className="rounded-lg border border-line bg-field p-6">
        <h1 className="text-2xl font-semibold tracking-tight text-ink">Daftar ke Arkon</h1>
        <p className="mt-2 text-sm leading-6 text-ink-muted">
          Buat akun dengan Google, lalu pilih cara Anda menggunakan Arkon.
        </p>

        <div className="mt-6">
          <SocialLoginButton mode="register" />
        </div>

        <p className="mt-4 text-center text-xs leading-5 text-ink-subtle">
          Sudah punya akun?{" "}
          <Link href="/login" className="font-medium text-ink underline underline-offset-4">
            Masuk
          </Link>
        </p>
      </div>

      <p className="mt-4 text-center text-xs leading-5 text-ink-subtle">
        Dengan mendaftar, Anda menyetujui ketentuan dan kebijakan privasi Arkon.
      </p>
    </section>
  );
}
