// @vitest-environment jsdom

import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import type { ArtistProfile as ArtistProfileContract } from "@/features/artists/schema/schema";

vi.mock("@/components/ui/storage-image", () => ({
  StorageImage: ({ alt, src }: { alt: string; src: string }) => (
    <span aria-label={alt} data-src={src} role="img" />
  ),
}));

vi.mock("@/features/reviews/components/review-form", () => ({
  ReviewForm: ({ artistName }: { artistName: string }) => <div>Form ulasan untuk {artistName}</div>,
}));

vi.mock("@/features/reviews/components/review-reply-form", () => ({
  ReviewReplyForm: () => <div>Form balasan</div>,
}));

const { ArtistProfile } = await import("../pages/artist-detail-pages");

const artistId = "10000000-0000-4000-8000-000000000002";
const categoryId = "10000000-0000-4000-8000-000000000001";
const serviceId = "20000000-0000-4000-8000-000000000001";
const reviewId = "50000000-0000-4000-8000-000000000001";
const linkId = "10000000-0000-4000-8000-000000000003";

const completeArtist: ArtistProfileContract = {
  id: artistId,
  slug: "siti-wulandari",
  displayName: "Siti Wulandari",
  tagline: "Batik tulis dan pewarna alami tradisional",
  about: "Perajin batik tulis dengan motif tradisional.",
  logoUrl: null,
  bannerUrl: null,
  city: "Kota Yogyakarta",
  region: "Daerah Istimewa Yogyakarta",
  category: {
    id: categoryId,
    slug: "kriya-tradisional",
    name: "Batik & Tekstil",
  },
  services: [
    {
      id: serviceId,
      artistPageId: artistId,
      title: "Jasa Batik Custom",
      description: "Pembuatan batik tulis untuk seragam dan koleksi.",
      priceMin: 350000,
      priceMax: 1500000,
      priceNote: "Harga bergantung pada motif.",
      durationNote: "2–4 minggu",
      status: "active",
      archivedAt: null,
      sortOrder: 1,
      images: [],
      createdAt: "2026-01-01T00:00:00.000Z",
      updatedAt: "2026-01-01T00:00:00.000Z",
    },
  ],
  reviews: [
    {
      id: reviewId,
      rating: 5,
      comment: "Hasilnya rapi dan sangat puas dengan motifnya.",
      reply: "Terima kasih atas masukannya.",
      repliedAt: "2026-01-03T00:00:00.000Z",
      createdAt: "2026-01-02T00:00:00.000Z",
      updatedAt: "2026-01-03T00:00:00.000Z",
      reviewerName: "Budi Santoso",
      reviewerRole: "user",
      reviewerIsOwner: false,
    },
  ],
  links: [
    {
      id: linkId,
      artistPageId: artistId,
      type: "social",
      label: "Instagram",
      url: "https://instagram.com/siti-wulandari",
      sortOrder: 1,
    },
  ],
  averageRating: 5,
  viewer: null,
};

const emptyArtist: ArtistProfileContract = {
  ...completeArtist,
  tagline: null,
  about: null,
  city: null,
  region: null,
  category: null,
  services: [],
  reviews: [],
  links: [],
  averageRating: null,
};

afterEach(() => {
  cleanup();
});

describe("ArtistProfile", () => {
  it("merender profil dengan data layanan, ulasan, dan tautan yang tersimpan", () => {
    render(
      <ArtistProfile artist={completeArtist} viewer={{ name: "Budi Santoso", role: "user" }} />,
    );

    expect(screen.getByRole("heading", { level: 1, name: "Siti Wulandari" })).toBeTruthy();
    expect(screen.getByText("Jasa Batik Custom")).toBeTruthy();
    expect(screen.getByText("Hasilnya rapi dan sangat puas dengan motifnya.")).toBeTruthy();
    expect(screen.getByRole("link", { name: /^Instagram/ })).toBeTruthy();
    expect(screen.getByText("https://instagram.com/siti-wulandari")).toBeTruthy();
    expect(screen.queryByText("Ecko Show")).toBeNull();
  });

  it("menampilkan estado kosong tanpa membuat kontak atau ulasan fiktif", () => {
    render(<ArtistProfile artist={emptyArtist} viewer={null} />);

    expect(screen.getByText("Belum ada layanan aktif.")).toBeTruthy();
    expect(screen.getByText("Belum ada ulasan.")).toBeTruthy();
    expect(screen.getByText("Belum ada kontak yang dipublikasikan.")).toBeTruthy();
    expect(screen.queryByText("Kontak & media sosial")).toBeNull();
    expect(screen.queryByText("Ecko Show")).toBeNull();
  });
});
