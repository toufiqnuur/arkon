// @vitest-environment jsdom

import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("@/features/reviews/actions", () => ({
  createPublicReviewAction: async () => ({ ok: false, message: "" }),
}));

const { ReviewForm } = await import("../components/review-form");

afterEach(() => {
  cleanup();
});

describe("ReviewForm", () => {
  it("menampilkan ajakan masuk untuk tamu", () => {
    render(
      <ReviewForm
        artistPageId="11111111-1111-4111-8111-111111111111"
        artistName="Siti"
        viewer={null}
        hasReviewed={false}
      />,
    );

    expect(screen.getByRole("link", { name: "Masuk untuk menulis ulasan" })).toBeTruthy();
    expect(screen.queryByRole("form", { name: "Tulis ulasan" })).toBeNull();
  });

  it("menampilkan ringkasan bila pengguna sudah menulis ulasan", () => {
    render(
      <ReviewForm
        artistPageId="11111111-1111-4111-8111-111111111111"
        artistName="Siti"
        viewer={{ name: "Budi" }}
        hasReviewed
      />,
    );

    expect(screen.getByText("Ulasan Anda")).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Kirim ulasan" })).toBeNull();
  });

  it("menampilkan form ulasan untuk pengguna yang belum menulis ulasan", () => {
    render(
      <ReviewForm
        artistPageId="11111111-1111-4111-8111-111111111111"
        artistName="Siti"
        viewer={{ name: "Budi" }}
        hasReviewed={false}
      />,
    );

    expect(screen.getByRole("button", { name: "Kirim ulasan" })).toBeTruthy();
    expect(screen.getByLabelText("Ulasan")).toBeTruthy();
    expect(screen.getAllByRole("radio")).toHaveLength(5);
  });
});
