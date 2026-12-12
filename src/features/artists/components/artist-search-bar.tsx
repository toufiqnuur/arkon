"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

interface ArtistSearchBarProps {
  /** Nilai awal kata kunci. */
  initialQuery?: string;
  /** URL tujuan saat form disubmit. */
  action?: string;
  placeholder?: string;
  submitLabel?: string;
  tone?: "surface" | "inverse";
  /**
   * Slot kontrol filter tambahan, misalnya `<select name="kategori">`.
   * Kontrol native di dalam slot otomatis ikut terkirim saat form disubmit.
   */
  filterOption?: React.ReactNode;
}

export function ArtistSearchBar({
  initialQuery = "",
  action = "/explore",
  placeholder = "Cari nama seniman atau kata kunci…",
  submitLabel = "Cari",
  tone = "surface",
  filterOption,
}: ArtistSearchBarProps) {
  const router = useRouter();
  const [query, setQuery] = useState(initialQuery);

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const formData = new FormData(event.currentTarget);
    const params = new URLSearchParams();

    for (const [key, value] of formData.entries()) {
      if (typeof value !== "string") {
        continue;
      }

      const trimmedValue = value.trim();

      if (trimmedValue) {
        params.set(key, trimmedValue);
      }
    }

    const search = params.toString();
    router.push(search.length > 0 ? `${action}?${search}` : action);
  }

  const submitClassName =
    tone === "inverse"
      ? "bg-highlight text-ink hover:bg-highlight/90"
      : "bg-accent text-accent-contrast hover:bg-accent-hover";

  return (
    <search className={`${tone === "inverse" ? "mt-8" : "mt-6"} w-full`}>
      <form
        onSubmit={handleSubmit}
        className="flex flex-col gap-2 rounded-[32px] border border-line bg-surface p-2 sm:flex-row sm:items-center"
      >
        <label className="sr-only" htmlFor="artist-search-keyword">
          Kata kunci seniman
        </label>
        <input
          id="artist-search-keyword"
          name="q"
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder={placeholder}
          className="min-h-12 w-full flex-1 rounded-none border-0 bg-transparent px-4 text-base text-ink outline-none placeholder:text-ink-subtle"
        />

        {filterOption ? (
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">{filterOption}</div>
        ) : null}

        <button
          type="submit"
          className={`min-h-12 shrink-0 rounded-pill px-7 text-[15px] font-semibold transition ${submitClassName}`}
        >
          {submitLabel}
        </button>
      </form>
    </search>
  );
}
