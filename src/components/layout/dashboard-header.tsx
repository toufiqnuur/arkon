"use client";

import { useState } from "react";

import { DashboardSidebar } from "@/components/layout/dashboard-sidebar";
import { Drawer } from "@/components/ui/drawer";

export interface DashboardHeaderProps {
  onToggleSidebar: () => void;
  sidebarExpanded: boolean;
}

export function DashboardHeader({ onToggleSidebar, sidebarExpanded }: DashboardHeaderProps) {
  const [drawerOpen, setDrawerOpen] = useState(false);

  return (
    <>
      <Drawer.Root swipeDirection="left" open={drawerOpen} onOpenChange={setDrawerOpen}>
        <Drawer.Trigger
          aria-label="Buka menu dashboard"
          className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-line bg-surface text-ink transition-colors hover:border-line-strong focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none lg:hidden"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path
              d="M4 6h16M4 12h16M4 18h16"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
          </svg>
        </Drawer.Trigger>

        <Drawer.Portal>
          <Drawer.Backdrop className="fixed inset-0 z-50 min-h-dvh bg-ink/35 opacity-[calc(var(--backdrop-opacity)*(1-var(--drawer-swipe-progress)))] transition-opacity duration-200 data-ending-style:opacity-0 data-starting-style:opacity-0" />
          <Drawer.Viewport className="fixed inset-0 z-50 flex items-stretch justify-start">
            <Drawer.Popup className="h-full w-[min(20rem,85vw)] max-w-[85vw] transform-[translateX(var(--drawer-swipe-movement-x))] border-r border-line bg-surface shadow-float transition-transform duration-200 outline-none data-ending-style:transform-[translateX(-100%)] data-starting-style:transform-[translateX(-100%)]">
              <Drawer.Content className="flex h-full min-h-0 flex-col p-5">
                <div className="mb-8 flex items-center justify-between gap-4">
                  <div>
                    <Drawer.Title className="font-serif text-xl font-semibold text-ink">
                      Dashboard Seniman
                    </Drawer.Title>
                    <Drawer.Description className="mt-1 text-xs text-ink-subtle">
                      Kelola profil, layanan, dan ulasan Anda.
                    </Drawer.Description>
                  </div>
                  <Drawer.Close
                    aria-label="Tutup menu dashboard"
                    className="flex size-10 shrink-0 items-center justify-center rounded-lg text-ink-muted transition-colors hover:bg-canvas hover:text-ink focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none"
                  >
                    <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
                      <path
                        d="M4 4l10 10M14 4L4 14"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                      />
                    </svg>
                  </Drawer.Close>
                </div>

                <DashboardSidebar variant="drawer" onNavigate={() => setDrawerOpen(false)} />
              </Drawer.Content>
            </Drawer.Popup>
          </Drawer.Viewport>
        </Drawer.Portal>
      </Drawer.Root>

      <button
        type="button"
        onClick={onToggleSidebar}
        aria-label={sidebarExpanded ? "Ciutkan sidebar dashboard" : "Perluas sidebar dashboard"}
        aria-expanded={sidebarExpanded}
        title={sidebarExpanded ? "Ciutkan sidebar" : "Perluas sidebar"}
        className="hidden size-10 shrink-0 items-center justify-center rounded-xl border border-line bg-surface text-ink transition-colors hover:border-line-strong focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none lg:flex"
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M4 6h16M4 12h16M4 18h16"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </svg>
      </button>
    </>
  );
}
