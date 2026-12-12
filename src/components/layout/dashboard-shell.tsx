"use client";

import { useState } from "react";

import { DashboardAccountMenu } from "@/components/layout/dashboard-account-menu";
import { DashboardHeader } from "@/components/layout/dashboard-header";
import { DashboardSidebar } from "@/components/layout/dashboard-sidebar";

export function DashboardShell({ children }: { children: React.ReactNode }) {
  const [sidebarExpanded, setSidebarExpanded] = useState(true);

  return (
    <div className="min-h-dvh bg-canvas lg:grid lg:grid-cols-[auto_minmax(0,1fr)]">
      <DashboardSidebar expanded={sidebarExpanded} />

      <div className="min-w-0">
        <header className="sticky top-0 z-30 border-b border-line bg-canvas/95 backdrop-blur">
          <div className="mx-auto flex h-18 w-full max-w-6xl items-center gap-4 px-4 sm:px-6">
            <DashboardHeader
              sidebarExpanded={sidebarExpanded}
              onToggleSidebar={() => setSidebarExpanded((current) => !current)}
            />

            <div className="min-w-0 flex-1">
              <p className="hidden font-mono text-[10px] tracking-[0.08em] text-ink-subtle uppercase sm:block">
                Seniman / Dashboard
              </p>
              <h1 className="truncate text-base font-semibold tracking-tight text-ink sm:text-lg">
                Dashboard
              </h1>
            </div>

            <div className="hidden h-8 w-px bg-line sm:block" />
            <DashboardAccountMenu />
          </div>
        </header>

        <main className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 sm:py-8">{children}</main>
      </div>
    </div>
  );
}
