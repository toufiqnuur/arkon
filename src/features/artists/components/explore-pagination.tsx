import Link from "next/link";

import type { ArtistExploreFilters } from "@/features/artists/schema/schema";

interface ExplorePaginationProps {
  filters: ArtistExploreFilters;
  page: number;
  totalPages: number;
}

export function buildExploreHref(filters: ArtistExploreFilters, page: number) {
  const params = new URLSearchParams();

  if (filters.query) {
    params.set("q", filters.query);
  }

  if (filters.province) {
    params.set("provinsi", filters.province);
  }

  if (filters.category) {
    params.set("kategori", filters.category);
  }

  if (page > 1) {
    params.set("page", String(page));
  }

  const search = params.toString();

  return search.length > 0 ? `/explore?${search}` : "/explore";
}

export function buildPageItems(current: number, totalPages: number): Array<number | "gap"> {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, index) => index + 1);
  }

  const pages = new Set<number>([1, totalPages, current - 1, current, current + 1]);
  const sorted = [...pages].filter((page) => page >= 1 && page <= totalPages).sort((a, b) => a - b);
  const items: Array<number | "gap"> = [];
  let previous = 0;

  for (const page of sorted) {
    if (previous > 0 && page - previous > 1) {
      items.push("gap");
    }

    items.push(page);
    previous = page;
  }

  return items;
}

const linkClassName =
  "inline-flex min-w-9 items-center justify-center rounded-md border border-line-strong px-3 py-1.5 text-sm font-medium text-ink-muted transition hover:border-inverse hover:text-ink";
const activeLinkClassName =
  "inline-flex min-w-9 items-center justify-center rounded-md bg-inverse px-3 py-1.5 text-sm font-medium text-ink-inverse";
const disabledClassName =
  "inline-flex min-w-9 cursor-not-allowed items-center justify-center rounded-md border border-line px-3 py-1.5 text-sm font-medium text-ink-subtle";

export function ExplorePagination({ filters, page, totalPages }: ExplorePaginationProps) {
  if (totalPages <= 1) {
    return null;
  }

  const items = buildPageItems(page, totalPages);
  const hasPrevious = page > 1;
  const hasNext = page < totalPages;

  return (
    <nav
      aria-label="Navigasi halaman hasil"
      className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-6"
    >
      {hasPrevious ? (
        <Link href={buildExploreHref(filters, page - 1)} className={linkClassName} rel="prev">
          Sebelumnya
        </Link>
      ) : (
        <span className={disabledClassName} aria-disabled="true">
          Sebelumnya
        </span>
      )}

      <ul className="flex flex-wrap items-center gap-1">
        {items.map((item, index) =>
          item === "gap" ? (
            <li
              // biome-ignore lint/suspicious/noArrayIndexKey: posisi gap bersifat statis
              key={`gap-${index}`}
              className="px-1 text-sm text-ink-subtle"
            >
              …
            </li>
          ) : (
            <li key={item}>
              <Link
                href={buildExploreHref(filters, item)}
                aria-current={item === page ? "page" : undefined}
                className={item === page ? activeLinkClassName : linkClassName}
              >
                {item}
              </Link>
            </li>
          ),
        )}
      </ul>

      {hasNext ? (
        <Link href={buildExploreHref(filters, page + 1)} className={linkClassName} rel="next">
          Berikutnya
        </Link>
      ) : (
        <span className={disabledClassName} aria-disabled="true">
          Berikutnya
        </span>
      )}
    </nav>
  );
}
