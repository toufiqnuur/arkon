"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";

import { StorageImage } from "@/components/ui/storage-image";
import { ArtistPageForm } from "@/features/artists/components/artist-page-form";
import {
  dashboardArtistPageQueryKey,
  dashboardArtistPageQueryOptions,
  updateDashboardArtistPage,
} from "@/features/artists/queries/dashboard-queries";
import type { DashboardArtistPage } from "@/features/artists/schema/dashboard-schema";
import { formatDate } from "@/lib/utils/format-date";
import { getInitials } from "@/lib/utils/get-initials";

type PanggungMode = "view" | "edit";

interface ArtistPageViewProps {
  page: DashboardArtistPage | null;
  onEdit: () => void;
}

function ArtistPageView({ page, onEdit }: ArtistPageViewProps) {
  if (!page) {
    return (
      <div className="rounded-xl border border-dashed border-line-strong bg-field px-6 py-12 text-center">
        <h2 className="font-semibold text-ink">Belum ada halaman artist</h2>
        <p className="mx-auto mt-1 max-w-md text-sm text-ink-subtle">
          Buat halaman publik terlebih dahulu agar profil, layanan, dan ulasan Anda dapat
          ditampilkan.
        </p>
        <button
          type="button"
          onClick={onEdit}
          className="mt-5 rounded-lg bg-inverse px-4 py-2 text-sm font-medium text-ink-inverse hover:bg-inverse"
        >
          Buat halaman
        </button>
      </div>
    );
  }

  const location = [page.city, page.region].filter(Boolean).join(", ");

  return (
    <section className="overflow-hidden rounded-xl border border-line bg-field">
      {page.bannerUrl ? (
        <div className="relative aspect-[3/1] bg-track">
          <StorageImage
            src={page.bannerUrl}
            alt={`Banner ${page.displayName}`}
            className="object-cover"
            sizes="(max-width: 1024px) 100vw, 900px"
          />
        </div>
      ) : null}

      <div className="flex flex-col gap-5 border-b border-line p-5 sm:flex-row sm:items-start sm:justify-between sm:p-6">
        <div className="flex min-w-0 gap-4">
          {page.logoUrl ? (
            <div className="relative size-14 shrink-0 overflow-hidden rounded-full bg-track">
              <StorageImage
                src={page.logoUrl}
                alt={`Logo ${page.displayName}`}
                className="object-cover"
                sizes="56px"
              />
            </div>
          ) : (
            <div
              className="flex size-14 shrink-0 items-center justify-center rounded-full bg-inverse text-sm font-semibold text-ink-inverse"
              aria-hidden="true"
            >
              {getInitials(page.displayName)}
            </div>
          )}
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-xl font-semibold text-ink">{page.displayName}</h2>
              <span
                className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                  page.isPublished ? "bg-track text-feature" : "bg-track text-rating"
                }`}
              >
                {page.isPublished ? "Dipublikasikan" : "Draft"}
              </span>
            </div>
            {page.tagline ? (
              <p className="mt-1 text-sm leading-6 text-ink-muted">{page.tagline}</p>
            ) : (
              <p className="mt-1 text-sm text-ink-subtle italic">Tagline belum diisi.</p>
            )}
          </div>
        </div>

        <button
          type="button"
          onClick={onEdit}
          className="shrink-0 rounded-lg border border-line-strong bg-field px-4 py-2 text-sm font-medium text-ink hover:bg-surface"
        >
          Edit halaman
        </button>
      </div>

      <dl className="grid gap-px bg-line sm:grid-cols-2">
        <div className="bg-field px-5 py-4 sm:px-6">
          <dt className="text-xs font-medium tracking-wide text-ink-subtle uppercase">Kategori</dt>
          <dd className="mt-1 text-sm text-ink">{page.category?.name ?? "Belum ditentukan"}</dd>
        </div>
        <div className="bg-field px-5 py-4 sm:px-6">
          <dt className="text-xs font-medium tracking-wide text-ink-subtle uppercase">Lokasi</dt>
          <dd className="mt-1 text-sm text-ink">{location || "Belum diisi"}</dd>
        </div>
        <div className="bg-field px-5 py-4 sm:px-6">
          <dt className="text-xs font-medium tracking-wide text-ink-subtle uppercase">Slug</dt>
          <dd className="mt-1 text-sm text-ink">/seniman/{page.slug}</dd>
        </div>
        <div className="bg-field px-5 py-4 sm:px-6">
          <dt className="text-xs font-medium tracking-wide text-ink-subtle uppercase">
            Terakhir diperbarui
          </dt>
          <dd className="mt-1 text-sm text-ink">{formatDate(page.updatedAt)}</dd>
        </div>
      </dl>

      <div className="border-t border-line px-5 py-5 sm:px-6">
        <h3 className="text-sm font-semibold text-ink">Tentang seniman</h3>
        {page.about ? (
          <p className="mt-2 text-sm leading-7 whitespace-pre-line text-ink-muted">{page.about}</p>
        ) : (
          <p className="mt-2 text-sm text-ink-subtle italic">Belum ada deskripsi.</p>
        )}
      </div>

      {page.isPublished ? (
        <div className="border-t border-line bg-surface px-5 py-4 sm:px-6">
          <a
            href={`/seniman/${page.slug}`}
            target="_blank"
            rel="noreferrer"
            className="text-sm font-medium text-ink underline underline-offset-4 hover:text-ink-muted"
          >
            Lihat halaman publik ↗
          </a>
        </div>
      ) : null}
    </section>
  );
}

function PanggungSkeleton() {
  return (
    <div role="status" aria-busy="true" aria-label="Memuat halaman panggung" className="space-y-4">
      <div className="h-8 w-56 animate-pulse rounded bg-line" />
      <div className="h-72 animate-pulse rounded-xl bg-line" />
    </div>
  );
}

export function DashboardPanggung() {
  const queryClient = useQueryClient();
  const [mode, setMode] = useState<PanggungMode>("view");
  const { data, isError, isPending, refetch } = useQuery(dashboardArtistPageQueryOptions);

  const mutation = useMutation({
    mutationFn: updateDashboardArtistPage,
    onSuccess: (updatedData) => {
      queryClient.setQueryData(dashboardArtistPageQueryKey, updatedData);
      setMode("view");
    },
  });

  function startEditing() {
    mutation.reset();
    setMode("edit");
  }

  function cancelEditing() {
    mutation.reset();
    setMode("view");
  }

  async function savePage(values: Parameters<typeof updateDashboardArtistPage>[0]) {
    try {
      await mutation.mutateAsync(values);
    } catch {
      return;
    }
  }

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm text-ink-subtle">Kelola profil publik Anda</p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-ink">Panggung</h1>
        </div>

        <div className="inline-flex w-fit rounded-lg border border-line bg-field p-1">
          <button
            type="button"
            onClick={() => setMode("view")}
            aria-pressed={mode === "view"}
            className={`rounded-md px-3 py-1.5 text-sm font-medium transition ${
              mode === "view" ? "bg-inverse text-ink-inverse" : "text-ink-subtle hover:text-ink"
            }`}
          >
            View
          </button>
          <button
            type="button"
            onClick={startEditing}
            aria-pressed={mode === "edit"}
            className={`rounded-md px-3 py-1.5 text-sm font-medium transition ${
              mode === "edit" ? "bg-inverse text-ink-inverse" : "text-ink-subtle hover:text-ink"
            }`}
          >
            Edit
          </button>
        </div>
      </header>

      {isPending ? <PanggungSkeleton /> : null}

      {isError ? (
        <div className="rounded-xl border border-line-strong bg-track p-5">
          <h2 className="font-semibold text-accent">Halaman gagal dimuat</h2>
          <p className="mt-1 text-sm text-accent">
            Terjadi masalah saat mengambil data halaman artist.
          </p>
          <button
            type="button"
            onClick={() => refetch()}
            className="mt-4 rounded-lg bg-accent px-3 py-2 text-sm font-medium text-ink-inverse"
          >
            Coba lagi
          </button>
        </div>
      ) : null}

      {data && mode === "view" ? <ArtistPageView page={data.page} onEdit={startEditing} /> : null}

      {data && mode === "edit" ? (
        <ArtistPageForm
          key={data.page?.id ?? "new-artist-page"}
          page={data.page}
          categories={data.categories}
          submitting={mutation.isPending}
          errorMessage={mutation.error?.message ?? null}
          onSubmit={savePage}
          onCancel={cancelEditing}
        />
      ) : null}
    </div>
  );
}
