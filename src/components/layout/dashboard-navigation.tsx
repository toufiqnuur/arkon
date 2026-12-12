import type { ReactNode } from "react";

export type DashboardNavigationIcon =
  | "grid"
  | "stage"
  | "services"
  | "reviews"
  | "profile"
  | "message";

export interface DashboardNavigationItem {
  href: string;
  label: string;
  icon: DashboardNavigationIcon;
}

export interface DashboardNavigationGroup {
  label: string;
  items: readonly DashboardNavigationItem[];
}

export const dashboardNavigationGroups = [
  {
    label: "Domain",
    items: [
      { href: "/dashboard", label: "Overview", icon: "grid" },
      { href: "/dashboard/panggung", label: "Panggung", icon: "stage" },
      { href: "/dashboard/layanan", label: "Layanan", icon: "services" },
      { href: "/dashboard/ulasan", label: "Ulasan", icon: "reviews" },
      { href: "/dashboard/chat", label: "Pesan", icon: "message" },
    ],
  },
  {
    label: "Utilitas",
    items: [{ href: "/dashboard/profiles", label: "Profiles", icon: "profile" }],
  },
] as const satisfies readonly DashboardNavigationGroup[];

export function DashboardNavigationIcon({
  name,
  className,
}: {
  name: DashboardNavigationIcon;
  className?: string;
}) {
  const commonProps = {
    width: 20,
    height: 20,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.8,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    className,
  };

  switch (name) {
    case "grid":
      return (
        <svg {...commonProps} aria-hidden="true" focusable="false">
          <rect x="3" y="3" width="7" height="7" rx="1.5" />
          <rect x="14" y="3" width="7" height="7" rx="1.5" />
          <rect x="3" y="14" width="7" height="7" rx="1.5" />
          <rect x="14" y="14" width="7" height="7" rx="1.5" />
        </svg>
      );
    case "stage":
      return (
        <svg {...commonProps} aria-hidden="true" focusable="false">
          <path d="M4 9h16v10H4z" />
          <path d="M7 9V5h10v4M8 13h8M8 16h5" />
        </svg>
      );
    case "services":
      return (
        <svg {...commonProps} aria-hidden="true" focusable="false">
          <path d="M4 8h16v11H4z" />
          <path d="M9 8V5h6v3M4 12h16M10 12v2h4v-2" />
        </svg>
      );
    case "reviews":
      return (
        <svg {...commonProps} aria-hidden="true" focusable="false">
          <path d="M12 3l2.7 5.5 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1-4.4-4.3 6.1-.9L12 3z" />
        </svg>
      );
    case "profile":
      return (
        <svg {...commonProps} aria-hidden="true" focusable="false">
          <circle cx="12" cy="8" r="4" />
          <path d="M4.5 21a7.5 7.5 0 0115 0" />
        </svg>
      );
    case "message":
      return (
        <svg {...commonProps} aria-hidden="true" focusable="false">
          <path d="M2 4h16c.5 0 1 .2 1.5.5L12 7l-5 4L3.5 4.5C2 5.2.5 5.5.5 5H2c0-.2.2-.5.5-.5z" />
        </svg>
      );
  }
}

export function DashboardNavigationList({
  groups = dashboardNavigationGroups,
  activeHref,
  renderItem,
  showGroupLabels = true,
  showItemLabels = true,
  className,
}: {
  groups?: readonly DashboardNavigationGroup[];
  activeHref?: string;
  renderItem?: (item: DashboardNavigationItem, children: ReactNode, isActive: boolean) => ReactNode;
  showGroupLabels?: boolean;
  showItemLabels?: boolean;
  className?: string;
}) {
  return (
    <div className={className}>
      {groups.map((group) => (
        <section key={group.label} className="mb-6 last:mb-0">
          {showGroupLabels ? (
            <h3 className="mb-2 px-3 font-mono text-[10px] font-semibold tracking-[0.12em] text-ink-subtle uppercase">
              {group.label}
            </h3>
          ) : null}
          <ul className="space-y-1">
            {group.items.map((item) => {
              const isActive = activeHref === item.href;
              const content = (
                <>
                  <DashboardNavigationIcon name={item.icon} className="shrink-0" />
                  {showItemLabels ? <span>{item.label}</span> : null}
                </>
              );

              return (
                <li key={item.href}>
                  {renderItem ? (
                    renderItem(item, content, isActive)
                  ) : (
                    <span
                      className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium ${
                        isActive
                          ? "bg-inverse text-ink-inverse"
                          : "text-ink-muted hover:bg-surface hover:text-ink"
                      }`}
                    >
                      {content}
                    </span>
                  )}
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
}
