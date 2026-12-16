import { AccountBottomNav, AccountSidebar } from "@/components/layout/account-navigation";
import { AccountsHeader } from "@/components/layout/accounts-header";
import { QueryProvider } from "@/components/providers/query-provider";

export default function AccountsLayout({ children }: LayoutProps<"/accounts">) {
  return (
    <QueryProvider>
      <AccountsHeader />
      <div className="mx-auto grid w-full max-w-6xl gap-6 px-4 py-8 pb-28 md:grid-cols-[15rem_minmax(0,1fr)] md:pb-8">
        <div className="hidden self-start md:sticky md:top-6 md:block">
          <AccountSidebar />
        </div>
        <main className="min-w-0">{children}</main>
      </div>
      <AccountBottomNav />
    </QueryProvider>
  );
}
