"use client";

import { useState } from "react";

import { authClient } from "@/lib/auth/auth-client";

interface DemoLoginButtonProps {
  email: string;
  password: string;
  label: string;
  redirectTo?: string;
}

export function DemoLoginButton({
  email,
  password,
  label,
  redirectTo = "/",
}: DemoLoginButtonProps) {
  const [isPending, setIsPending] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  async function handleLogin() {
    if (isPending) {
      return;
    }

    setIsPending(true);
    setErrorMessage(null);

    try {
      const result = await authClient.signIn.email({
        email,
        password,
      });

      if (result.error) {
        setErrorMessage("Login demo gagal. Jalankan `bun db:seed` lalu coba lagi.");
        setIsPending(false);
        return;
      }

      window.location.assign(redirectTo);
    } catch {
      setErrorMessage("Login demo gagal. Periksa koneksi lalu coba lagi.");
      setIsPending(false);
    }
  }

  return (
    <div>
      <button
        type="button"
        onClick={() => void handleLogin()}
        disabled={isPending}
        aria-busy={isPending}
        className="w-full rounded-md border border-line-strong bg-field px-4 py-2.5 text-sm font-medium text-ink hover:bg-surface disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isPending ? "Memproses..." : label}
      </button>

      {errorMessage ? (
        <p role="alert" className="mt-3 text-sm text-accent">
          {errorMessage}
        </p>
      ) : null}
    </div>
  );
}
