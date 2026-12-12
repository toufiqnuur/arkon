"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { DashboardNavigationList } from "@/components/layout/dashboard-navigation";

export interface DashboardSidebarProps {
  expanded?: boolean;
  onNavigate?: () => void;
  variant?: "persistent" | "drawer";
}

export function DashboardSidebar({
  expanded = true,
  onNavigate,
  variant = "persistent",
}: DashboardSidebarProps) {
  const pathname = usePathname();
  const isDrawer = variant === "drawer";

  return (
    <aside
      className={
        isDrawer
          ? "flex h-full min-h-0 w-full flex-col bg-surface"
          : `sticky top-0 z-40 hidden h-dvh flex-col border-r border-line bg-surface px-4 py-5 transition-[width] duration-200 lg:flex ${
              expanded ? "w-64" : "w-20"
            }`
      }
    >
      <nav
        aria-label={isDrawer ? "Navigasi dashboard drawer" : "Navigasi dashboard"}
        className="min-h-0 flex-1 overflow-y-auto"
      >
        <DashboardNavigationList
          activeHref={pathname}
          showGroupLabels={expanded}
          showItemLabels={expanded}
          renderItem={(item, children, isActive) => (
            <Link
              href={item.href}
              title={expanded ? undefined : item.label}
              aria-current={isActive ? "page" : undefined}
              onClick={onNavigate}
              className={`flex items-center rounded-xl text-sm font-medium ${
                expanded ? "gap-3 px-3 py-2.5" : "size-10 justify-center"
              } ${
                isActive
                  ? "bg-inverse text-ink-inverse"
                  : "text-ink-muted hover:bg-surface hover:text-ink"
              }`}
            >
              {children}
            </Link>
          )}
        />
      </nav>
    </aside>
  );
}
