import Link from "next/link";

import { StorageImage } from "@/components/ui/storage-image";
import { getArtToneClass } from "@/features/artists/lib/art-tone";
import type { ArtistProfile as ArtistProfileContract } from "@/features/artists/schema/schema";
import { ReviewForm } from "@/features/reviews/components/review-form";
import { ReviewReplyForm } from "@/features/reviews/components/review-reply-form";
import { formatDate } from "@/lib/utils/format-date";
import { formatPriceRange } from "@/lib/utils/format-price";
import { getInitials } from "@/lib/utils/get-initials";

interface ArtistProfileProps {
  artist: ArtistProfileContract;
  viewer: { name: string; role: "user" | "artist" | null } | null;
}

type ArtistService = ArtistProfileContract["services"][number];
type ArtistReview = ArtistProfileContract["reviews"][number];
type ArtistLink = ArtistProfileContract["links"][number];

const ratingFormatter = new Intl.NumberFormat("id-ID", {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
});

function formatRating(rating: number) {
  return ratingFormatter.format(rating);
}

function getPrimaryInitial(name: string) {
  return name.trim().charAt(0).toUpperCase() || "A";
}

function supportsDirectChat(link: ArtistLink) {
  if (link.type === "contact") {
    return true;
  }

  try {
    const hostname = new URL(link.url).hostname.replace(/^www\./, "").toLowerCase();

    return (
      hostname === "instagram.com" ||
      hostname.endsWith(".instagram.com") ||
      hostname === "wa.me" ||
      hostname.endsWith(".whatsapp.com")
    );
  } catch {
    return false;
  }
}

function StarRating({ rating }: { rating: number }) {
  return (
    <span
      role="img"
      aria-label={`${rating} dari 5 bintang`}
      className="text-[17px] tracking-[0.12em] text-rating"
    >
      {"★".repeat(rating)}
      <span className="text-rating-empty">{"★".repeat(5 - rating)}</span>
    </span>
  );
}

function ArtistBanner({ artist }: { artist: ArtistProfileContract }) {
  const initial = getPrimaryInitial(artist.displayName);

  if (artist.bannerUrl) {
    return (
      <div className="relative h-55 overflow-hidden rounded-2xl bg-track sm:h-65">
        <StorageImage
          src={artist.bannerUrl}
          alt={`Banner ${artist.displayName}`}
          className="object-cover"
          sizes="(max-width: 1200px) 100vw, 1136px"
          loading="eager"
        />
      </div>
    );
  }

  return (
    <div
      className={`relative h-55 overflow-hidden rounded-2xl sm:h-65 ${getArtToneClass(artist.slug)}`}
      aria-label={`Banner ${artist.displayName}`}
      role="img"
    >
      <span className="absolute inset-0 flex items-center justify-center font-serif text-[96px] font-medium text-surface/90 sm:text-[120px]">
        {initial}
      </span>
      <span
        aria-hidden="true"
        className="absolute right-[-14%] bottom-[-30%] aspect-square w-[70%] rounded-full border-[14px] border-surface/20"
      />
      <span
        aria-hidden="true"
        className="absolute top-[-12%] left-[-8%] aspect-square w-[36%] rounded-full border-[14px] border-surface/20"
      />
    </div>
  );
}

function ArtistIdentity({ artist }: { artist: ArtistProfileContract }) {
  const initial = getPrimaryInitial(artist.displayName);

  return (
    <div className="size-28 shrink-0 overflow-hidden rounded-[32px] border-[6px] border-canvas bg-inverse">
      {artist.logoUrl ? (
        <StorageImage
          src={artist.logoUrl}
          alt={`Logo ${artist.displayName}`}
          className="object-cover"
          sizes="112px"
          loading="eager"
        />
      ) : (
        <span
          aria-hidden="true"
          className="flex size-full items-center justify-center font-serif text-[52px] font-medium text-highlight"
        >
          {initial}
        </span>
      )}
    </div>
  );
}

function ProfileHeader({ artist }: { artist: ArtistProfileContract }) {
  const location = artist.region ?? artist.city;
  const lead = artist.tagline ?? artist.about;
  const hasAdditionalAbout = Boolean(
    artist.tagline && artist.about && artist.tagline.trim() !== artist.about.trim(),
  );

  return (
    <header>
      <ArtistIdentity artist={artist} />

      <div className="mt-5 flex flex-wrap gap-2">
        {location ? (
          <span className="rounded-pill bg-surface px-3.5 py-1.5 font-mono text-xs tracking-[0.04em] text-ink uppercase">
            {location}
          </span>
        ) : null}

        {artist.category ? (
          <span className="rounded-pill bg-surface px-3.5 py-1.5 font-mono text-xs tracking-[0.04em] text-ink uppercase">
            {artist.category.name}
          </span>
        ) : null}

        {artist.averageRating !== null ? (
          <span className="rounded-pill bg-surface px-3.5 py-1.5 font-mono text-xs tracking-[0.04em] text-ink uppercase">
            <span className="text-rating">★</span> {formatRating(artist.averageRating)} ·{" "}
            {artist.reviews.length} ulasan
          </span>
        ) : null}
      </div>

      <h1 className="mt-3 font-serif text-[38px] leading-[1.15] font-medium text-ink min-[860px]:text-[52px] sm:text-[46px]">
        {artist.displayName}
      </h1>

      {lead ? (
        <div className="mt-4 max-w-[620px] text-[18px] leading-8 text-ink-muted">
          <p>{lead}</p>
          {hasAdditionalAbout ? <p className="mt-2 text-[15px]">{artist.about}</p> : null}
        </div>
      ) : null}
    </header>
  );
}

function ServiceCard({ service }: { service: ArtistService }) {
  const firstImage = service.images[0];
  const hasPrice = service.priceMin !== null || service.priceMax !== null;

  return (
    <article className="overflow-hidden rounded-lg border border-line bg-surface">
      <div className="relative aspect-[16/7] overflow-hidden bg-track">
        {firstImage ? (
          <StorageImage
            src={firstImage.imageUrl}
            alt={`Gambar ${service.title}`}
            className="object-cover"
            sizes="(max-width: 640px) 100vw, 360px"
            loading="lazy"
          />
        ) : (
          <div
            className={`absolute inset-0 flex items-center justify-center ${getArtToneClass(service.id)}`}
            aria-label={`Gambar ${service.title}`}
            role="img"
          >
            <span className="font-serif text-[52px] font-medium text-surface/90">
              {getPrimaryInitial(service.title)}
            </span>
            <span
              aria-hidden="true"
              className="absolute -right-[12%] -bottom-[40%] aspect-square w-[70%] rounded-full border-[14px] border-surface/20"
            />
            <span
              aria-hidden="true"
              className="absolute -top-[12%] -left-[8%] aspect-square w-[36%] rounded-full border-[14px] border-surface/20"
            />
          </div>
        )}
      </div>

      <div className="p-5">
        <h3 className="font-serif text-[22px] font-medium text-ink">{service.title}</h3>
        <p className="mt-2 text-[15px] leading-7 text-ink-muted">{service.description}</p>

        <div className="mt-4 flex flex-wrap gap-2">
          <span className="rounded-pill bg-canvas px-3.5 py-1.5 font-mono text-xs font-medium text-accent-hover">
            {formatPriceRange(service)}
          </span>
          {service.durationNote ? (
            <span className="rounded-pill bg-canvas px-3.5 py-1.5 font-mono text-xs text-ink-subtle">
              {service.durationNote}
            </span>
          ) : null}
        </div>

        {hasPrice && service.priceNote ? (
          <p className="mt-3 text-xs leading-5 text-ink-subtle">{service.priceNote}</p>
        ) : null}
      </div>
    </article>
  );
}

function ReviewSummary({
  averageRating,
  reviews,
}: {
  averageRating: number;
  reviews: ArtistReview[];
}) {
  const distribution = [5, 4, 3, 2, 1].map((rating) => ({
    rating,
    count: reviews.filter((review) => review.rating === rating).length,
  }));

  return (
    <div className="mb-5 grid items-center gap-8 rounded-xl border border-line bg-surface p-6 sm:grid-cols-[auto_1fr] sm:gap-10 sm:p-7">
      <div className="min-w-[150px]">
        <p className="font-serif text-[64px] leading-none font-medium text-ink">
          {formatRating(averageRating)}
        </p>
        <div className="mt-2">
          <StarRating rating={Math.round(averageRating)} />
        </div>
        <p className="mt-2 font-mono text-xs tracking-[0.05em] text-ink-subtle uppercase">
          {reviews.length} ulasan
        </p>
      </div>

      <div className="grid gap-1.5">
        {distribution.map(({ rating, count }) => {
          const percentage = reviews.length > 0 ? (count / reviews.length) * 100 : 0;

          return (
            <div key={rating} className="flex items-center gap-2.5 text-sm text-ink">
              <span className="w-8 shrink-0">{rating} ★</span>
              <div className="h-2 flex-1 overflow-hidden rounded-pill bg-track">
                <div
                  className="h-full rounded-pill bg-rating"
                  style={{ width: `${percentage}%` }}
                />
              </div>
              <span className="w-6 text-right text-ink-subtle">{count}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function ReviewCard({
  review,
  artist,
  canReply,
}: {
  review: ArtistReview;
  artist: ArtistProfileContract;
  canReply: boolean;
}) {
  const showArtistLabel = review.reviewerRole === "artist" && !review.reviewerIsOwner;

  return (
    <article className="rounded-lg border border-line bg-surface p-5 sm:p-[22px]">
      <div className="flex flex-wrap items-center gap-3">
        <span
          aria-hidden="true"
          className={`flex size-10 shrink-0 items-center justify-center rounded-full font-serif text-base font-semibold text-accent-contrast ${getArtToneClass(review.reviewerName)}`}
        >
          {getInitials(review.reviewerName)}
        </span>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <p className="font-semibold text-ink">{review.reviewerName}</p>
            {showArtistLabel ? (
              <span className="rounded-pill bg-inverse px-2.5 py-1 font-mono text-[10px] tracking-[0.04em] text-ink-inverse uppercase">
                Seniman
              </span>
            ) : null}
          </div>
          <time
            dateTime={review.createdAt}
            className="mt-0.5 block font-mono text-xs tracking-[0.05em] text-ink-subtle uppercase"
          >
            {formatDate(review.createdAt)}
          </time>
        </div>

        <StarRating rating={review.rating} />
      </div>

      {review.comment ? (
        <p className="mt-4 text-[15px] leading-7 whitespace-pre-line text-ink-muted">
          {review.comment}
        </p>
      ) : (
        <p className="mt-4 text-[15px] text-ink-subtle italic">Tanpa komentar.</p>
      )}

      {review.reply ? (
        <div className="mt-4 rounded-[18px] bg-canvas p-4 sm:ml-6">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-xs tracking-[0.05em] text-ink uppercase">
              Balasan pemilik
            </span>
            <span className="rounded-pill bg-accent px-2.5 py-1 font-mono text-[10px] text-accent-contrast">
              {artist.displayName}
            </span>
          </div>
          <p className="mt-1.5 text-[15px] leading-7 whitespace-pre-line text-ink-muted">
            {review.reply}
          </p>
        </div>
      ) : null}

      {canReply ? <ReviewReplyForm reviewId={review.id} existingReply={review.reply} /> : null}
    </article>
  );
}

function ContactAside({
  artist,
  canMessage,
}: {
  artist: ArtistProfileContract;
  canMessage: boolean;
}) {
  const primaryLink =
    artist.links.find((link) => link.type === "contact") ??
    artist.links.find((link) => link.type === "social") ??
    artist.links[0];
  const primaryActionLabel = primaryLink
    ? supportsDirectChat(primaryLink)
      ? "Chat langsung"
      : `Hubungi via ${primaryLink.label}`
    : null;

  return (
    <aside className="rounded-xl bg-inverse p-7 text-ink-inverse min-[860px]:sticky min-[860px]:top-6 min-[860px]:mt-[72px]">
      <h2 className="font-serif text-[22px] font-medium">
        Tertarik mengundang {artist.displayName}?
      </h2>
      <p className="mt-2 text-[15px] leading-6 text-ink-inverse-muted">
        Ceritakan acara, kebutuhan, dan lokasinya.
      </p>

      {canMessage ? (
        <Link
          href={`/pesan?seniman=${artist.slug}`}
          className="mt-5 flex min-h-12 w-full items-center justify-center rounded-pill bg-highlight px-5 font-semibold text-ink transition hover:brightness-95"
        >
          Pesan via Arkon
        </Link>
      ) : null}

      {primaryLink && primaryActionLabel ? (
        <a
          href={primaryLink.url}
          target="_blank"
          rel="noopener noreferrer"
          className={`${canMessage ? "mt-3" : "mt-5"} flex min-h-12 w-full items-center justify-center rounded-pill border border-ink-inverse/25 px-5 font-semibold text-ink-inverse transition hover:bg-ink-inverse/10`}
        >
          {primaryActionLabel}
        </a>
      ) : !canMessage ? (
        <p className="mt-5 rounded-md bg-ink-inverse/10 px-4 py-3 text-sm text-ink-inverse-muted">
          Belum ada kontak yang dipublikasikan.
        </p>
      ) : null}

      {artist.links.length > 0 ? (
        <>
          <p className="mt-6 mb-2 font-mono text-xs tracking-[0.05em] text-ink-inverse-muted uppercase">
            Kontak & media sosial
          </p>
          <div className="grid gap-2">
            {artist.links.map((link) => (
              <ArtistContactLink key={link.id} link={link} />
            ))}
          </div>
        </>
      ) : null}
    </aside>
  );
}

function ArtistContactLink({ link }: { link: ArtistLink }) {
  return (
    <a
      href={link.url}
      target="_blank"
      rel="noopener noreferrer"
      className="flex items-center justify-between gap-4 rounded-md bg-ink-inverse/10 px-4 py-3 text-ink-inverse transition hover:bg-ink-inverse/15"
    >
      <span className="min-w-0">
        <span className="block shrink-0">{link.label}</span>
        <span className="block truncate font-mono text-xs text-highlight">{link.url}</span>
      </span>
    </a>
  );
}

export function ArtistProfile({ artist, viewer }: ArtistProfileProps) {
  const canReply = artist.viewer?.isOwner ?? false;

  return (
    <main className="pb-20">
      <div className="container">
        <ArtistBanner artist={artist} />

        <div className="relative -mt-14 grid grid-cols-1 items-start gap-12 min-[860px]:grid-cols-[minmax(0,1fr)_340px]">
          <div className="min-w-0 sm:px-4">
            <ProfileHeader artist={artist} />

            <section className="mt-12" aria-labelledby="artist-services-title">
              <h2
                id="artist-services-title"
                className="font-serif text-[28px] leading-tight font-medium text-ink"
              >
                Layanan
              </h2>

              {artist.services.length > 0 ? (
                <div className="mt-5 grid grid-cols-[repeat(auto-fill,minmax(260px,1fr))] gap-7">
                  {artist.services.map((service) => (
                    <ServiceCard key={service.id} service={service} />
                  ))}
                </div>
              ) : (
                <p className="mt-5 text-sm text-ink-subtle">Belum ada layanan aktif.</p>
              )}
            </section>

            <section className="mt-16" aria-labelledby="artist-reviews-title">
              <h2
                id="artist-reviews-title"
                className="font-serif text-[28px] leading-tight font-medium text-ink"
              >
                Ulasan
              </h2>

              {artist.reviews.length > 0 && artist.averageRating !== null ? (
                <div className="mt-5">
                  <ReviewSummary averageRating={artist.averageRating} reviews={artist.reviews} />
                </div>
              ) : null}

              {artist.reviews.length > 0 ? (
                <div className="grid gap-4">
                  {artist.reviews.map((review) => (
                    <ReviewCard
                      key={review.id}
                      review={review}
                      artist={artist}
                      canReply={canReply}
                    />
                  ))}
                </div>
              ) : (
                <p className="mt-5 text-sm text-ink-subtle">Belum ada ulasan.</p>
              )}

              <div className="mt-6">
                <ReviewForm
                  artistPageId={artist.id}
                  artistName={artist.displayName}
                  viewer={viewer}
                  hasReviewed={artist.viewer?.hasReviewed ?? false}
                />
              </div>
            </section>
          </div>

          <ContactAside artist={artist} canMessage={viewer?.role === "user"} />
        </div>
      </div>
    </main>
  );
}
