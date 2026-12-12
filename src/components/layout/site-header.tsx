import { SiteHeaderNav } from "@/components/layout/site-header-nav";

export function SiteHeader() {
  return (
    <header className="relative z-50 bg-canvas">
      <div className="mx-auto w-full max-w-[1200px] px-5 min-[720px]:px-8">
        <SiteHeaderNav />
      </div>
    </header>
  );
}
