// @vitest-environment jsdom

import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("@/features/services/queries/dashboard-queries", () => ({
  createDashboardService: async () => ({ ok: true, data: { id: "service-1" } }),
  updateDashboardService: async () => ({ ok: true, data: { id: "service-1" } }),
  deleteDashboardService: async () => ({ ok: true, data: { id: "service-1" } }),
  deleteDashboardServiceImages: async () => ({ ok: true, data: { imageKeys: [] } }),
  updateDashboardServiceImages: async () => ({ ok: true, data: { imageKeys: [] } }),
}));

const { ServiceForm } = await import("../components/service-form");

afterEach(() => {
  cleanup();
});

describe("ServiceForm", () => {
  it("menampilkan field wajib layanan pada mode tambah", () => {
    render(<ServiceForm service={null} onCancel={() => {}} onSaved={() => {}} />);

    expect(screen.getByLabelText(/Nama layanan/)).toBeTruthy();
    expect(screen.getByLabelText(/Deskripsi/)).toBeTruthy();
    expect(screen.getByRole("button", { name: "Simpan layanan" })).toBeTruthy();
  });
});
