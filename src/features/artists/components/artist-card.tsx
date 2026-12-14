import Link from "next/link";

import { getArtToneClass } from "@/features/artists/lib/art-tone";
import type { ArtistDirectoryItem } from "@/features/artists/schema/schema";
import { getInitials } from "@/lib/utils/get-initials";

interface ArtistCardProps {
  artist: ArtistDirectoryItem;
}

export function ArtistCard({ artist }: ArtistCardProps) {
  const location = [artist.city, artist.region].filter(Boolean).join(", ");
  const artTone = getArtToneClass(artist.slug);
  const badgeLabel =
    artist.averageRating !== null
      ? `★ ${artist.averageRating.toFixed(1)}`
      : `${artist.reviewCount} ulasan`;

  return (
    <Link
      href={`/seniman/${artist.slug}`}
      className="group block overflow-hidden rounded-lg border border-line bg-surface transition duration-300 hover:-translate-y-1 hover:border-accent hover:shadow-raise"
    >
      <div className={`relative aspect-[4/3] overflow-hidden ${artTone}`}>
        <span className="absolute inset-0 flex items-center justify-center font-serif text-6xl text-surface/90 transition-transform duration-500 group-hover:scale-[1.02]">
          {getInitials(artist.displayName)}
        </span>
        <span
          aria-hidden="true"
          className="absolute -right-[14%] -bottom-[30%] aspect-square w-[70%] rounded-full border-[14px] border-surface/20"
        />
        <span
          aria-hidden="true"
          className="absolute -top-[12%] -left-[8%] aspect-square w-[36%] rounded-full border-[14px] border-surface/20"
        />

        {(artist.region ?? artist.city) ? (
          <span className="absolute top-3.5 left-3.5 max-w-[85%] truncate rounded-pill bg-surface px-3 py-1 font-mono text-[11px] tracking-[0.04em] text-ink">
            {artist.region ?? artist.city}
          </span>
        ) : null}
      </div>

      <div className="p-5">
        {artist.category ? (
          <p className="font-mono text-xs tracking-[0.05em] text-ink-subtle uppercase">
            {artist.category.name}
          </p>
        ) : null}

        <h3 className="mt-2 font-serif text-2xl font-medium text-ink">{artist.displayName}</h3>

        <p className="mt-1.5 line-clamp-2 text-[15px] text-ink-muted">
          {artist.tagline ?? location}
        </p>

        <div className="mt-4 flex items-center justify-between gap-3">
          <span className="text-sm font-semibold text-accent">Lihat profil</span>
          <span className="rounded-pill bg-inverse px-4 py-2 text-[13px] font-semibold text-ink-inverse">
            {badgeLabel}
          </span>
        </div>
      </div>
    </Link>
  );
}
