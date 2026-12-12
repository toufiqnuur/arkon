import type { Metadata } from "next";
import { io } from "next/cache";
import { Suspense } from "react";

import { ExploreDirectory } from "@/features/artists/components/explore-pages";
import { getArtistCategories, getExploreArtists } from "@/features/artists/queries";
import { parseArtistExploreFilters } from "@/features/artists/schema";

export const metadata: Metadata = {
  title: "Jelajahi Seniman",
  description: "Cari seniman tradisional berdasarkan nama, kata kunci, kategori, dan provinsi.",
};

export default function ExplorePage({ searchParams }: PageProps<"/explore">) {
  return (
    <Suspense fallback={<ExploreDirectorySkeleton />}>
      <ExploreContent searchParams={searchParams} />
    </Suspense>
  );
}

async function ExploreContent({
  searchParams,
}: {
  searchParams: PageProps<"/explore">["searchParams"];
}) {
  await io();
  const params = await searchParams;
  const filters = parseArtistExploreFilters(params);
  const [result, categories] = await Promise.all([
    getExploreArtists(filters.query, filters.province, filters.category, filters.page),
    getArtistCategories(),
  ]);

  return <ExploreDirectory result={result} filters={filters} categories={categories} />;
}

function ExploreDirectorySkeleton() {
  return (
    <main className="container py-10 min-[860px]:py-14" aria-busy="true">
      <div className="h-4 w-32 animate-pulse rounded bg-line" />
      <div className="mt-3 h-8 w-64 animate-pulse rounded bg-line" />
      <div className="mt-6 flex max-w-2xl flex-col gap-3 sm:flex-row">
        <div className="h-11 w-full animate-pulse rounded-md bg-track" />
        <div className="h-11 w-56 animate-pulse rounded-md bg-track" />
      </div>
      <div className="mt-10 grid grid-cols-[repeat(auto-fill,minmax(300px,1fr))] gap-7">
        <div className="h-96 animate-pulse rounded-lg bg-track" />
        <div className="h-96 animate-pulse rounded-lg bg-track" />
        <div className="h-96 animate-pulse rounded-lg bg-track" />
      </div>
    </main>
  );
}
