import type { Metadata } from "next";

import { RegisterPanel } from "@/features/auth";

export const metadata: Metadata = {
  title: "Daftar",
  description: "Daftar ke platform seniman tradisional Arkon.",
};

export default function RegisterPage() {
  return <RegisterPanel />;
}
