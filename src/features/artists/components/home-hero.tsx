import { io } from "next/cache";

import { getArtToneClass } from "@/features/artists/lib/art-tone";
import { getArtistDirectory } from "@/features/artists/queries/queries";
import { getInitials } from "@/lib/utils/get-initials";

interface HeroTileProps {
  displayName: string;
  region: string | null;
  city: string | null;
  artTone: string;
  className?: string;
  monogramClassName?: string;
  pillPosition?: "top" | "bottom";
}

function HeroTile({
  displayName,
  region,
  city,
  artTone,
  className = "",
  monogramClassName = "text-6xl",
  pillPosition = "bottom",
}: HeroTileProps) {
  const label = region ?? city;

  return (
    <div className={`relative overflow-hidden ${artTone} ${className}`}>
      <span
        className={`absolute inset-0 flex items-center justify-center font-serif text-surface/90 ${monogramClassName}`}
      >
        {getInitials(displayName)}
      </span>
      <span
        aria-hidden="true"
        className="absolute right-[-14%] bottom-[-30%] aspect-square w-[70%] rounded-full border-14 border-surface/20"
      />
      <span
        aria-hidden="true"
        className="absolute top-[-12%] left-[-8%] aspect-square w-[36%] rounded-full border-14 border-surface/20"
      />

      {label ? (
        <span
          className={`absolute left-3.5 max-w-[85%] truncate rounded-pill bg-surface px-3 py-1 font-mono text-[11px] tracking-[0.04em] text-ink ${
            pillPosition === "top" ? "top-3.5" : "bottom-3.5"
          }`}
        >
          {label}
        </span>
      ) : null}
    </div>
  );
}

export async function HomeHeroCollage() {
  await io();
  const { artists } = await getArtistDirectory();
  const [first, second, third] = artists;

  if (!first || !second || !third) {
    return null;
  }

  return (
    <div className="grid grid-cols-2 gap-3.5">
      <HeroTile
        displayName={first.displayName}
        region={first.region}
        city={first.city}
        artTone={getArtToneClass(first.slug)}
        className="row-span-2 min-h-75 rounded-tl-pill rounded-tr-pill rounded-b-xl"
        monogramClassName="text-6xl"
      />
      <HeroTile
        displayName={second.displayName}
        region={second.region}
        city={second.city}
        artTone={getArtToneClass(second.slug)}
        className="min-h-42.5 rounded-xl rounded-bl-[120px]"
        monogramClassName="text-5xl"
      />
      <HeroTile
        displayName={third.displayName}
        region={third.region}
        city={third.city}
        artTone={getArtToneClass(third.slug)}
        className="min-h-42.5 rounded-xl rounded-tl-[120px]"
        monogramClassName="text-5xl"
      />
    </div>
  );
}

export async function HomeCategoryHint() {
  await io();
  const { categories } = await getArtistDirectory();
  const labels = categories.slice(0, 3).map((category) => category.name);

  if (labels.length === 0) {
    return null;
  }

  return (
    <p className="mt-3.5 font-mono text-xs tracking-wider text-ink-inverse-muted">
      Coba cari: {labels.join(", ")}
    </p>
  );
}

export function HomeHeroCollageSkeleton() {
  return (
    <div className="grid grid-cols-2 gap-3.5" aria-hidden="true">
      <div className="row-span-2 min-h-75 animate-pulse rounded-tl-pill rounded-tr-pill rounded-b-xl bg-track" />
      <div className="min-h-42.5 animate-pulse rounded-xl rounded-tl-[120px] bg-track" />
      <div className="min-h-42.5 animate-pulse rounded-xl rounded-bl-[120px] bg-track" />
    </div>
  );
}
