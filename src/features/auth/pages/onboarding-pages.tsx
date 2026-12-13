"use client";

import { useActionState } from "react";

import { type AccountRoleActionState, selectAccountRoleAction } from "@/features/auth/actions";

const initialState: AccountRoleActionState = {
  ok: false,
  message: "",
};

const roleOptions = [
  {
    value: "artist",
    title: "Saya adalah seniman",
    description: "Kelola profil, tawarkan layanan, dan terima pesanan.",
  },
  {
    value: "user",
    title: "Saya adalah pengguna",
    description: "Temukan seniman, telusuri layanan, dan beri ulasan.",
  },
] as const;

export function OnboardingPanel() {
  const [state, formAction, isPending] = useActionState(selectAccountRoleAction, initialState);

  return (
    <section className="mx-auto w-full max-w-md px-4 py-16">
      <div className="rounded-lg border border-line bg-field p-6">
        <h1 className="text-2xl font-semibold tracking-tight text-ink">Pilih jenis akun</h1>
        <p className="mt-2 text-sm leading-6 text-ink-muted">
          Akun Anda sudah berhasil dibuat. Pilih cara Anda ingin menggunakan Arkon.
        </p>

        <form action={formAction} className="mt-6 space-y-3" aria-busy={isPending}>
          {roleOptions.map((option) => (
            <button
              key={option.value}
              type="submit"
              name="role"
              value={option.value}
              disabled={isPending}
              className="flex w-full items-start gap-3 rounded-md border border-line-strong bg-field p-4 text-left transition-colors hover:bg-surface disabled:cursor-not-allowed disabled:opacity-60"
            >
              <span>
                <span className="block text-sm font-medium text-ink">{option.title}</span>
                <span className="mt-1 block text-xs leading-5 text-ink-subtle">
                  {option.description}
                </span>
              </span>
            </button>
          ))}
        </form>

        {state.message ? (
          <p role="alert" className="mt-3 text-sm text-accent">
            {state.message}
          </p>
        ) : null}
      </div>
    </section>
  );
}
