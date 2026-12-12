import type { Metadata } from "next";

import { LoginPanel } from "@/features/auth/components/login-pages";

export const metadata: Metadata = {
  title: "Masuk",
  description: "Masuk ke platform seniman tradisional Arkon.",
};

export default function LoginPage() {
  return <LoginPanel dummyEnabled={process.env.NODE_ENV === "development"} />;
}
