// @vitest-environment jsdom

import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("@/features/artists/queries/dashboard-queries", () => ({
  deleteArtistMediaUpload: async () => ({ ok: true, data: { deleted: true } }),
}));

vi.mock("@/lib/storage/r2-client", () => ({
  uploadArtistBanner: async () => ({ key: "artist-pages/page/banner.webp" }),
  uploadArtistLogo: async () => ({ key: "artist-pages/page/logo.png" }),
}));

const { ArtistPageForm } = await import("../components/artist-page-form");

afterEach(() => {
  cleanup();
});

describe("ArtistPageForm", () => {
  it("menampilkan field utama halaman seniman", () => {
    render(
      <ArtistPageForm
        page={null}
        categories={[]}
        submitting={false}
        errorMessage={null}
        onSubmit={async () => {}}
        onCancel={() => {}}
      />,
    );

    expect(screen.getByLabelText(/Nama seniman/)).toBeTruthy();
    expect(screen.getByLabelText(/Slug URL/)).toBeTruthy();
  });
});
