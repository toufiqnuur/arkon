import type { Metadata } from "next";
import { io } from "next/cache";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { ArtistProfile } from "@/features/artists/components/artist-detail-pages";
import { getArtistProfile } from "@/features/artists/queries";
import { getSession } from "@/lib/auth/guards";

export const metadata: Metadata = {
  title: "Profil Seniman",
};

export default function ArtistPage({ params }: PageProps<"/seniman/[slug]">) {
  return (
    <Suspense fallback={<ArtistProfileSkeleton />}>
      <ArtistProfileData params={params} />
    </Suspense>
  );
}

async function ArtistProfileData({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  await io();
  const session = await getSession();
  const artist = await getArtistProfile(slug, session?.user.id ?? null);

  if (!artist) {
    notFound();
  }

  return (
    <ArtistProfile
      artist={artist}
      viewer={session ? { name: session.user.name, role: session.user.role ?? null } : null}
    />
  );
}

function ArtistProfileSkeleton() {
  return (
    <main className="pb-20" aria-busy="true">
      <div className="container">
        <div className="h-[220px] animate-pulse rounded-2xl bg-track sm:h-[260px]" />
        <div className="relative -mt-14 grid items-start gap-12 min-[860px]:grid-cols-[minmax(0,1fr)_340px]">
          <div className="sm:px-4">
            <div className="size-28 animate-pulse rounded-[32px] border-[6px] border-canvas bg-track" />
            <div className="mt-5 flex gap-2">
              <div className="h-8 w-28 animate-pulse rounded-pill bg-track" />
              <div className="h-8 w-32 animate-pulse rounded-pill bg-track" />
            </div>
            <div className="mt-4 h-12 w-72 max-w-full animate-pulse rounded bg-track" />
            <div className="mt-4 h-5 w-full max-w-xl animate-pulse rounded bg-track" />
            <div className="mt-12 h-8 w-28 animate-pulse rounded bg-track" />
            <div className="mt-5 grid gap-7 sm:grid-cols-2">
              <div className="h-80 animate-pulse rounded-lg bg-track" />
              <div className="h-80 animate-pulse rounded-lg bg-track" />
            </div>
          </div>
          <div className="h-96 animate-pulse rounded-xl bg-track min-[860px]:sticky min-[860px]:top-6 min-[860px]:mt-[72px]" />
        </div>
      </div>
    </main>
  );
}
