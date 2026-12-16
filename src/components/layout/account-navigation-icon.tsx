import type { ReactNode } from "react";

export type AccountNavigationIcon = "profile" | "reviews" | "message";

export function AccountNavigationIconGlyph({
  name,
  className,
}: {
  name: AccountNavigationIcon;
  className?: string;
}): ReactNode {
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
    case "profile":
      return (
        <svg {...commonProps} aria-hidden="true" focusable="false">
          <circle cx="12" cy="8" r="4" />
          <path d="M4.5 21a7.5 7.5 0 0115 0" />
        </svg>
      );
    case "reviews":
      return (
        <svg {...commonProps} aria-hidden="true" focusable="false">
          <path d="M12 3l2.7 5.5 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1-4.4-4.3 6.1-.9L12 3z" />
        </svg>
      );
    case "message":
      return (
        <svg {...commonProps} aria-hidden="true" focusable="false">
          <path d="M21 11.5a8.38 8.38 0 01-.9 3.8 8.5 8.5 0 01-7.6 4.7 8.38 8.38 0 01-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 01-.9-3.8 8.5 8.5 0 014.7-7.6 8.38 8.38 0 013.8-.9h.5a8.48 8.48 0 018 8v.5z" />
        </svg>
      );
  }
}
