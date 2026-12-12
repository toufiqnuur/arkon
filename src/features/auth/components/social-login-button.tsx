"use client";

import { useState } from "react";

import { authClient } from "@/lib/auth/auth-client";

interface SocialLoginButtonProps {
  dummyEnabled: boolean;
}

export function SocialLoginButton({ dummyEnabled }: SocialLoginButtonProps) {
  const [isPending, setIsPending] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  async function handleLogin() {
    if (!dummyEnabled || isPending) {
      return;
    }

    setIsPending(true);
    setErrorMessage(null);

    try {
      const result = await authClient.signIn.email({
        email: "seniman@arkon.local",
        password: "SenimanDemo123!",
      });

      if (result.error) {
        setErrorMessage("Login demo gagal. Jalankan `bun db:seed` lalu coba lagi.");
        setIsPending(false);
        return;
      }

      setIsPending(false);
      window.location.assign("/dashboard");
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
        disabled={!dummyEnabled || isPending}
        aria-busy={isPending}
        className="w-full rounded-md border border-line-strong bg-field px-4 py-2.5 text-sm font-medium text-ink hover:bg-surface disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isPending
          ? "Memproses..."
          : dummyEnabled
            ? "Masuk dengan Google (dummy development)"
            : "Masuk dengan Google"}
      </button>

      {errorMessage ? (
        <p role="alert" className="mt-3 text-sm text-accent">
          {errorMessage}
        </p>
      ) : null}

      <p className="mt-3 text-center text-xs text-ink-subtle">
        {dummyEnabled
          ? "Tombol dummy hanya tersedia pada mode development."
          : "Login sosial sedang disiapkan."}
      </p>
    </div>
  );
}
