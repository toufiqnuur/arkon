import { io } from "next/cache";
import Link from "next/link";
import { Suspense } from "react";

import { ArtistCard } from "@/features/artists/components/artist-card";
import { ArtistSearchBar } from "@/features/artists/components/artist-search-bar";
import {
  HomeCategoryHint,
  HomeHeroCollage,
  HomeHeroCollageSkeleton,
} from "@/features/artists/components/home-hero";
import { getArtToneClassByIndex } from "@/features/artists/lib/art-tone";
import { getArtistDirectory } from "@/features/artists/queries/queries";

const artistSkeletonKeys = ["satu", "dua", "tiga", "empat", "lima", "enam"] as const;

const steps = [
  {
    title: "Temukan",
    description: "Cari seniman berdasarkan nama, kategori, atau provinsi.",
  },
  {
    title: "Pelajari",
    description: "Buka profil untuk melihat layanan, harga, dan ulasan.",
  },
  {
    title: "Hubungi",
    description: "Gunakan kontak yang tersedia untuk membahas kebutuhan Anda.",
  },
] as const;

export function ArtistDirectoryHome() {
  return (
    <>
      <section className="bg-canvas">
        <div className="container max-sm:px-0">
          <div className="bg-inverse px-4 py-10 min-[860px]:p-14 sm:rounded-2xl sm:p-8">
            <div className="grid items-center gap-10 min-[860px]:grid-cols-[1.1fr_.9fr]">
              <div>
                <p className="font-mono text-xs tracking-wider text-highlight uppercase">
                  Direktori seniman tradisional Indonesia
                </p>
                <h1 className="mt-4 font-serif text-[40px] leading-[1.15] font-medium text-ink-inverse min-[860px]:text-[52px]">
                  Temukan seniman untuk proyek dan acara Anda.
                </h1>
                <p className="mt-5 max-w-120 text-lg text-ink-inverse-muted">
                  Cari seniman dari berbagai daerah. Lihat profil, layanan, harga, dan ulasan
                  sebelum Anda menghubungi seniman.
                </p>

                <ArtistSearchBar tone="inverse" />

                <Suspense fallback={null}>
                  <HomeCategoryHint />
                </Suspense>
              </div>

              <Suspense fallback={<HomeHeroCollageSkeleton />}>
                <HomeHeroCollage />
              </Suspense>
            </div>
          </div>
        </div>
      </section>

      <Suspense fallback={<ArtistDirectorySkeleton />}>
        <ArtistDirectoryContent />
      </Suspense>

      <ArtistCTA />
    </>
  );
}

async function ArtistDirectoryContent() {
  await io();
  const { artists, categories, provinces } = await getArtistDirectory();

  return (
    <>
      <section id="kategori" className="container mt-7 py-7 md:mt-9 md:py-9">
        <h2 className="font-serif text-[34px] font-medium text-ink">Pilih kategori</h2>
        <p className="mt-2 text-ink-muted">Temukan seniman sesuai bidangnya.</p>

        <div className="mt-7 grid grid-cols-[repeat(auto-fit,minmax(190px,1fr))] gap-4">
          {categories.map((category, index) => (
            <Link
              key={category.id}
              href={`/explore?kategori=${encodeURIComponent(category.slug)}`}
              className={`flex min-h-[140px] flex-col justify-end rounded-xl p-[22px] text-ink-inverse transition duration-300 hover:-translate-y-1 hover:shadow-raise ${getArtToneClassByIndex(index)}`}
            >
              <h3 className="font-serif text-[22px] font-medium">{category.name}</h3>
              <span className="mt-1 text-[13px] opacity-90">{category.artistCount} seniman</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="container py-7 md:py-9">
        <h2 className="font-serif text-[34px] font-medium text-ink">Telusuri profil seniman</h2>

        <div className="mt-6 mb-8 flex flex-wrap gap-2">
          <Link
            href="/explore"
            className="min-h-11 rounded-pill border border-line-strong bg-inverse px-[18px] py-2.5 text-[13px] font-medium text-ink-inverse"
          >
            Semua provinsi
          </Link>
          {provinces.map((province) => (
            <Link
              key={province}
              href={`/explore?provinsi=${encodeURIComponent(province)}`}
              className="min-h-11 rounded-pill border border-line-strong bg-surface px-[18px] py-2.5 text-[13px] font-medium text-ink transition hover:border-accent"
            >
              {province}
            </Link>
          ))}
        </div>

        {artists.length > 0 ? (
          <div className="grid grid-cols-[repeat(auto-fill,minmax(300px,1fr))] gap-7">
            {artists.map((artist) => (
              <ArtistCard key={artist.id} artist={artist} />
            ))}
          </div>
        ) : (
          <div className="rounded-xl border border-dashed border-line-strong bg-surface px-6 py-12 text-center">
            <p className="font-medium text-ink">Belum ada profil yang tersedia</p>
            <p className="mt-1 text-sm text-ink-muted">
              Silakan coba lagi setelah profil pertama dipublikasikan.
            </p>
          </div>
        )}

        <div className="mt-10 flex justify-center">
          <Link
            href="/explore"
            className="rounded-pill border border-line-strong bg-surface px-6 py-3 text-sm font-semibold text-ink transition hover:border-accent hover:bg-track"
          >
            Lihat semua seniman
          </Link>
        </div>
      </section>
    </>
  );
}

function ArtistDirectorySkeleton() {
  return (
    <div role="status" aria-busy="true" aria-label="Memuat daftar seniman">
      <section className="container py-14 min-[860px]:py-18">
        <div className="h-8 w-64 animate-pulse rounded bg-line" />
        <div className="mt-7 grid grid-cols-[repeat(auto-fit,minmax(190px,1fr))] gap-4">
          {["satu", "dua", "tiga", "empat"].map((key) => (
            <div key={key} className="h-[140px] animate-pulse rounded-xl bg-track" />
          ))}
        </div>
      </section>

      <section className="container py-14 min-[860px]:py-18">
        <div className="h-8 w-48 animate-pulse rounded bg-line" />
        <div className="mt-8 grid grid-cols-[repeat(auto-fill,minmax(300px,1fr))] gap-7">
          {artistSkeletonKeys.map((key) => (
            <div key={key} className="h-96 animate-pulse rounded-lg bg-track" />
          ))}
        </div>
      </section>
    </div>
  );
}

function ArtistCTA() {
  return (
    <div className="mb-7 space-y-6 py-7 md:mb-9 md:py-9">
      <section id="cara-menggunakan" className="container">
        <div className="rounded-2xl bg-feature p-8 min-[860px]:p-14">
          <h2 className="font-serif text-[34px] font-medium text-ink-inverse">
            Dari pencarian hingga kontak
          </h2>

          <div className="mt-8 grid grid-cols-[repeat(auto-fit,minmax(220px,1fr))] gap-8">
            {steps.map((step, index) => (
              <div key={step.title}>
                <p className="font-serif text-[56px] leading-none font-medium text-highlight">
                  {index + 1}
                </p>
                <h3 className="mt-1 font-serif text-[22px] font-medium text-ink-inverse">
                  {step.title}
                </h3>
                <p className="mt-2 text-ink-inverse-muted">{step.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="container">
        <div className="flex flex-wrap items-center justify-between gap-6 rounded-2xl bg-highlight p-8 lg:p-14">
          <div>
            <h2 className="font-serif text-[32px] font-medium text-ink">
              Anda seniman atau pemilik sanggar?
            </h2>
            <p className="mt-2 text-ink">
              Siapkan profil, layanan, dan kontak agar Anda mudah ditemukan.
            </p>
          </div>
          <Link
            href="/login"
            className="rounded-pill bg-inverse px-7 py-3.5 font-semibold text-ink-inverse transition hover:bg-ink"
          >
            Masuk sebagai seniman
          </Link>
        </div>
      </section>
    </div>
  );
}
