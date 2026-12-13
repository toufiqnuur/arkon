import Link from "next/link";
import Identity from "@/components/ui/identity";

export default function AuthLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <header className="border-b border-line-strong bg-field">
        <div className="container flex h-20 items-center justify-between">
          <Link href="/">
            <Identity />
          </Link>
          <div className="inline-flex gap-2">
            <Link
              href="/login"
              className="rounded-pill bg-ink/8 px-4 py-2.5 text-[15px] text-ink transition-colors hover:bg-ink/5"
            >
              Masuk
            </Link>
            <Link
              href="/register"
              className="rounded-pill bg-inverse px-4 py-2.5 text-[15px] text-ink-inverse transition-colors hover:bg-inverse/80"
            >
              Daftar
            </Link>
          </div>
        </div>
      </header>
      <main className="h-[calc(100dvh-5rem-1px)] lg:flex lg:items-center">{children}</main>
    </>
  );
}
