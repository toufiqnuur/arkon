export function BrandLogo({ className }: { className?: string }) {
  return (
    <svg
      aria-label="Arkon Brand"
      width="32"
      height="32"
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      <circle cx="12" cy="15" r="7.5" stroke="currentColor" strokeWidth="3" />
      <circle cx="12" cy="12" r="10.5" stroke="currentColor" strokeWidth="3" />
    </svg>
  );
}

type IdentityTone = "accent" | "highlight" | "inverse";

const toneClass: Record<IdentityTone, string> = {
  accent: "text-accent",
  highlight: "text-highlight",
  inverse: "text-ink-inverse",
};

interface IdentityProps {
  tone?: IdentityTone;
  className?: string;
}

export default function Identity({ tone = "accent", className }: IdentityProps) {
  return (
    <span
      className={`flex items-center gap-2.5 font-serif text-[30px] leading-none font-semibold ${toneClass[tone]} ${className ?? ""}`}
    >
      <BrandLogo className="size-8 shrink-0" />
      arkon
    </span>
  );
}
