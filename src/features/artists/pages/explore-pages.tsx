import Link from "next/link";

import { ArtistCard } from "@/features/artists/components/artist-card";
import { ArtistSearchBar } from "@/features/artists/components/artist-search-bar";
import { ExploreFilters } from "@/features/artists/components/explore-filters";
import { ExplorePagination } from "@/features/artists/components/explore-pagination";
import type {
  ArtistCategoryOption,
  ArtistExploreFilters,
  ArtistExploreResult,
} from "@/features/artists/schema/schema";

interface ExploreDirectoryProps {
  result: ArtistExploreResult;
  filters: ArtistExploreFilters;
  categories: ArtistCategoryOption[];
}

export function ExploreDirectory({ result, filters, categories }: ExploreDirectoryProps) {
  const { artists, total, page, pageSize, totalPages } = result;
  const hasFilters =
    filters.query.length > 0 || filters.province.length > 0 || filters.category.length > 0;
  const activeCategory = categories.find((item) => item.slug === filters.category);
  const firstItem = artists.length > 0 ? (page - 1) * pageSize + 1 : 0;
  const lastItem = firstItem + artists.length - 1;

  return (
    <main className="container py-10 min-[860px]:py-14">
      <div className="">
        <h1 className="mt-2 font-serif text-5xl font-medium tracking-tight text-ink">
          Jelajahi seniman
        </h1>
        <p className="mt-3 text-base leading-7 text-ink-muted">
          Cari berdasarkan nama, kata kunci, kategori, atau provinsi.
        </p>

        <ArtistSearchBar
          initialQuery={filters.query}
          action="/explore"
          filterOption={
            <ExploreFilters
              key={`${filters.category}-${filters.province}`}
              categories={categories}
              initialCategory={filters.category}
              initialProvince={filters.province}
            />
          }
        />
      </div>

      <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-6">
        <p className="text-sm text-ink-muted">
          {artists.length > 0 ? (
            <>
              Menampilkan <span className="font-medium text-ink">{firstItem}</span>–
              <span className="font-medium text-ink">{lastItem}</span> dari{" "}
              <span className="font-medium text-ink">{total}</span> seniman
            </>
          ) : (
            <>
              <span className="font-medium text-ink">{total}</span> seniman ditemukan
            </>
          )}
          {filters.query ? (
            <>
              {" "}
              untuk <span className="font-medium text-ink">{filters.query}</span>
            </>
          ) : null}
          {activeCategory ? (
            <>
              {" "}
              kategori <span className="font-medium text-ink">{activeCategory.name}</span>
            </>
          ) : null}
          {filters.province ? (
            <>
              {" "}
              di <span className="font-medium text-ink">{filters.province}</span>
            </>
          ) : null}
        </p>

        {hasFilters ? (
          <Link href="/explore" className="text-sm font-medium text-ink hover:underline">
            Hapus filter
          </Link>
        ) : null}
      </div>

      {artists.length > 0 ? (
        <div className="mt-5 grid grid-cols-[repeat(auto-fill,minmax(300px,1fr))] gap-7">
          {artists.map((artist) => (
            <ArtistCard key={artist.id} artist={artist} />
          ))}
        </div>
      ) : (
        <div className="mt-5 rounded-xl border border-dashed border-line-strong bg-surface px-6 py-12 text-center">
          <p className="font-medium text-ink">Seniman tidak ditemukan</p>
          <p className="mt-1 text-sm text-ink-muted">
            Coba kata kunci lain atau hapus filter kategori dan provinsi.
          </p>
          {hasFilters ? (
            <Link
              href="/explore"
              className="mt-4 inline-block rounded-pill bg-accent px-5 py-2.5 text-sm font-medium text-accent-contrast hover:bg-accent-hover"
            >
              Hapus filter
            </Link>
          ) : null}
        </div>
      )}

      <ExplorePagination filters={filters} page={page} totalPages={totalPages} />
    </main>
  );
}
