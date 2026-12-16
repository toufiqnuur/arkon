import Link from "next/link";

import { AccountMenu } from "@/components/layout/account-menu";
import Identity from "@/components/ui/identity";

export function AccountsHeader() {
  return (
    <header className="border-b border-line bg-canvas">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-3 px-4 py-4">
        <Link href="/" className="rounded-pill" aria-label="Beranda Arkon">
          <Identity />
        </Link>
        <AccountMenu variant="accounts" />
      </div>
    </header>
  );
}
