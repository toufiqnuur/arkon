"use client";

import { useState } from "react";

import { logoutAction } from "@/features/auth/actions";

export function useLogout() {
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState<string | null>(null);

  async function handleLogout() {
    if (isLoggingOut) {
      return;
    }

    setIsLoggingOut(true);
    setLogoutError(null);

    try {
      const result = await logoutAction();

      if (!result.ok) {
        setLogoutError("Gagal keluar. Coba lagi.");
        setIsLoggingOut(false);
        return;
      }

      window.location.assign("/");
    } catch {
      setLogoutError("Gagal keluar. Coba lagi.");
      setIsLoggingOut(false);
    }
  }

  return { isLoggingOut, logoutError, handleLogout };
}
