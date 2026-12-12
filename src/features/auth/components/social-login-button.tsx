"use client";

import { useState } from "react";

import { authClient } from "@/lib/auth/auth-client";
import type { RegistrationRole } from "@/lib/auth/registration-role";

interface SocialLoginButtonProps {
  registrationRole?: RegistrationRole;
}

export function SocialLoginButton({ registrationRole }: SocialLoginButtonProps) {
  const [isPending, setIsPending] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  async function handleLogin() {
    if (isPending) {
      return;
    }

    setIsPending(true);
    setErrorMessage(null);

    try {
      const result = await authClient.signIn.social({
        provider: "google",
        callbackURL:
          registrationRole === "artist"
            ? "/dashboard"
            : registrationRole === "user"
              ? "/"
              : "/dashboard",
        ...(registrationRole
          ? {
              requestSignUp: true,
              additionalData: { role: registrationRole },
            }
          : {}),
      });

      if (result.error) {
        setErrorMessage(
          registrationRole
            ? "Pendaftaran Google gagal. Silakan coba lagi."
            : "Login Google gagal. Silakan coba lagi.",
        );
        setIsPending(false);
      }
    } catch {
      setErrorMessage("Tidak dapat terhubung ke Google. Silakan coba lagi.");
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
        {isPending
          ? "Memproses..."
          : registrationRole
            ? "Daftar dengan Google"
            : "Masuk dengan Google"}
      </button>

      {errorMessage ? (
        <p role="alert" className="mt-3 text-sm text-accent">
          {errorMessage}
        </p>
      ) : null}
    </div>
  );
}
