"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

import { SocialLoginButton } from "@/features/auth/components/social-login-button";
import type { RegistrationRole } from "@/lib/auth/registration-role";

const roleOptions = [
  {
    value: "artist" as const,
    title: "Seniman",
    description: "Kelola profil, tawarkan layanan, dan terima pesanan.",
  },
  {
    value: "user" as const,
    title: "Pengguna",
    description: "Temukan seniman, telusuri layanan, dan beri ulasan.",
  },
];

export function RegisterPanel() {
  const pathname = usePathname();
  const router = useRouter();
  const searchParams = useSearchParams();
  const role: RegistrationRole = searchParams.get("role") === "artist" ? "artist" : "user";

  function handleRoleChange(nextRole: RegistrationRole) {
    const nextSearchParams = new URLSearchParams(searchParams.toString());
    nextSearchParams.set("role", nextRole);
    router.replace(`${pathname}?${nextSearchParams.toString()}`, { scroll: false });
  }

  return (
    <section className="mx-auto w-full max-w-md px-4 py-16">
      <div className="rounded-lg border border-line bg-field p-6">
        <h1 className="text-2xl font-semibold tracking-tight text-ink">Daftar ke Arkon</h1>
        <p className="mt-2 text-sm leading-6 text-ink-muted">
          Pilih jenis akun yang akan Anda gunakan di Arkon.
        </p>

        <fieldset className="mt-6">
          <legend className="text-sm font-medium text-ink">Jenis akun</legend>
          <div className="mt-3 space-y-3">
            {roleOptions.map((option) => {
              const isSelected = role === option.value;

              return (
                <label
                  key={option.value}
                  className={`flex cursor-pointer items-start gap-3 rounded-md border p-4 transition-colors ${
                    isSelected
                      ? "border-line-strong bg-surface"
                      : "border-line bg-field hover:bg-surface"
                  }`}
                >
                  <input
                    type="radio"
                    name="account-role"
                    value={option.value}
                    checked={isSelected}
                    onChange={() => handleRoleChange(option.value)}
                    className="mt-1 h-4 w-4 accent-ink"
                  />
                  <span>
                    <span className="block text-sm font-medium text-ink">{option.title}</span>
                    <span className="mt-1 block text-xs leading-5 text-ink-subtle">
                      {option.description}
                    </span>
                  </span>
                </label>
              );
            })}
          </div>
        </fieldset>

        <div className="mt-6">
          <SocialLoginButton registrationRole={role} />
        </div>

        <p className="mt-4 text-center text-xs leading-5 text-ink-subtle">
          Sudah punya akun?{" "}
          <Link href="/auth/login" className="font-medium text-ink underline underline-offset-4">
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
