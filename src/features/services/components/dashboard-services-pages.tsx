"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";

import { DashboardServiceCard } from "@/features/services/components/dashboard-service-card";
import { ServiceForm } from "@/features/services/components/service-form";
import {
  dashboardServicesQueryKey,
  dashboardServicesQueryOptions,
  deleteDashboardService,
  updateDashboardServiceArchive,
} from "@/features/services/queries/dashboard-queries";
import type {
  DashboardService,
  DashboardServiceFilter,
} from "@/features/services/schema/dashboard-schema";

const filters: Array<{ value: DashboardServiceFilter; label: string }> = [
  { value: "all", label: "Semua" },
  { value: "active", label: "Aktif" },
  { value: "draft", label: "Draft" },
  { value: "archived", label: "Arsip" },
];

function DashboardServicesSkeleton() {
  return (
    <div role="status" aria-busy="true" aria-label="Memuat layanan" className="space-y-6">
      <div className="h-8 w-40 animate-pulse rounded bg-line" />
      <div className="h-10 w-80 max-w-full animate-pulse rounded-lg bg-line" />
      <div className="grid gap-4 md:grid-cols-2">
        <div className="h-72 animate-pulse rounded-xl bg-line" />
        <div className="h-72 animate-pulse rounded-xl bg-line" />
      </div>
    </div>
  );
}

type DashboardServicesMode = "list" | "create" | "edit";

export function DashboardServices() {
  const queryClient = useQueryClient();
  const [filter, setFilter] = useState<DashboardServiceFilter>("all");
  const [mode, setMode] = useState<DashboardServicesMode>("list");
  const [editingService, setEditingService] = useState<DashboardService | null>(null);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; message: string } | null>(
    null,
  );
  const { data, isError, isPending, refetch } = useQuery(dashboardServicesQueryOptions(filter));

  const archiveMutation = useMutation({
    mutationFn: ({ id, action }: { id: string; action: "archive" | "restore" }) =>
      updateDashboardServiceArchive(id, action),
    onSuccess: async (_data, variables) => {
      setFeedback({
        type: "success",
        message:
          variables.action === "archive"
            ? "Layanan berhasil diarsipkan."
            : "Layanan berhasil dipulihkan.",
      });
      await queryClient.invalidateQueries({ queryKey: dashboardServicesQueryKey });
      await queryClient.invalidateQueries({ queryKey: ["dashboard", "overview"] });
    },
    onError: (error) => {
      setFeedback({
        type: "error",
        message: error instanceof Error ? error.message : "Gagal memperbarui layanan.",
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => deleteDashboardService(id),
    onSuccess: async () => {
      setFeedback({ type: "success", message: "Layanan berhasil dihapus." });
      await queryClient.invalidateQueries({ queryKey: dashboardServicesQueryKey });
      await queryClient.invalidateQueries({ queryKey: ["dashboard", "overview"] });
    },
    onError: (error) => {
      setFeedback({
        type: "error",
        message: error instanceof Error ? error.message : "Gagal menghapus layanan.",
      });
    },
  });

  function selectFilter(nextFilter: DashboardServiceFilter) {
    setFilter(nextFilter);
    setFeedback(null);
  }

  function openCreateForm() {
    setFeedback(null);
    setEditingService(null);
    setMode("create");
  }

  function openEditForm(service: DashboardService) {
    setFeedback(null);
    setEditingService(service);
    setMode("edit");
  }

  function closeForm() {
    setMode("list");
    setEditingService(null);
  }

  async function handleSaved(message: string) {
    setMode("list");
    setEditingService(null);
    setFeedback({ type: "success", message });
    await queryClient.invalidateQueries({ queryKey: dashboardServicesQueryKey });
    await queryClient.invalidateQueries({ queryKey: ["dashboard", "overview"] });
  }

  if (isPending) {
    return <DashboardServicesSkeleton />;
  }

  if (isError || !data) {
    return (
      <div className="rounded-xl border border-line-strong bg-track p-5">
        <h1 className="font-semibold text-accent">Layanan gagal dimuat</h1>
        <p className="mt-1 text-sm text-accent">
          Terjadi masalah saat mengambil data layanan. Silakan coba lagi.
        </p>
        <button
          type="button"
          onClick={() => refetch()}
          className="mt-4 rounded-lg bg-accent px-3 py-2 text-sm font-medium text-ink-inverse"
        >
          Coba lagi
        </button>
      </div>
    );
  }

  if (mode === "create" || mode === "edit") {
    return (
      <ServiceForm
        service={mode === "edit" ? editingService : null}
        onCancel={closeForm}
        onSaved={(message) => void handleSaved(message)}
      />
    );
  }

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-sm text-ink-subtle">Katalog layanan</p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-ink">Layanan</h1>
          <p className="mt-1 text-sm text-ink-subtle">
            Kelola layanan yang ditampilkan pada halaman artist Anda.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreateForm}
          disabled={data.artist === null}
          title={
            data.artist === null
              ? "Buat halaman artist terlebih dahulu sebelum menambahkan layanan"
              : undefined
          }
          className="rounded-lg bg-inverse px-4 py-2 text-sm font-medium text-ink-inverse disabled:cursor-not-allowed disabled:opacity-50"
        >
          + Tambah layanan
        </button>
      </header>

      <nav aria-label="Filter layanan" className="flex flex-wrap gap-2">
        {filters.map((item) => {
          const isActive = filter === item.value;
          const count = data.totals[item.value];

          return (
            <button
              key={item.value}
              type="button"
              onClick={() => selectFilter(item.value)}
              aria-pressed={isActive}
              className={`rounded-full border px-3 py-1.5 text-sm font-medium ${
                isActive
                  ? "border-inverse bg-inverse text-ink-inverse"
                  : "border-line bg-field text-ink-muted hover:border-line-strong"
              }`}
            >
              {item.label}{" "}
              <span className={isActive ? "text-ink-subtle" : "text-ink-subtle"}>{count}</span>
            </button>
          );
        })}
      </nav>

      {feedback ? (
        <p
          role="status"
          className={`rounded-lg border px-4 py-3 text-sm ${
            feedback.type === "success"
              ? "border-line-strong bg-track text-feature"
              : "border-line-strong bg-track text-accent"
          }`}
        >
          {feedback.message}
        </p>
      ) : null}

      {data.artist === null ? (
        <div className="rounded-xl border border-line-strong bg-track p-5">
          <h2 className="font-semibold text-rating">Profil artist belum dibuat</h2>
          <p className="mt-1 text-sm text-rating">
            Buat halaman artist terlebih dahulu sebelum menambahkan layanan.
          </p>
        </div>
      ) : data.services.length === 0 ? (
        <div className="rounded-xl border border-dashed border-line-strong bg-field px-5 py-12 text-center">
          <h2 className="font-semibold text-ink">Tidak ada layanan pada filter ini</h2>
          <p className="mt-1 text-sm text-ink-subtle">
            Pilih filter lain atau tambahkan layanan baru.
          </p>
        </div>
      ) : (
        <section aria-label="Daftar layanan" className="grid gap-4 md:grid-cols-2">
          {data.services.map((service) => {
            const isPendingAction =
              archiveMutation.isPending && archiveMutation.variables?.id === service.id;
            const isDeleting = deleteMutation.isPending && deleteMutation.variables === service.id;

            return (
              <DashboardServiceCard
                key={service.id}
                service={service}
                isPending={isPendingAction || isDeleting}
                onEdit={() => openEditForm(service)}
                onArchive={() => {
                  setFeedback(null);
                  archiveMutation.mutate({
                    id: service.id,
                    action: service.archivedAt === null ? "archive" : "restore",
                  });
                }}
                onDelete={() => {
                  const confirmed = window.confirm(
                    `Hapus layanan "${service.title}"? Tindakan ini tidak dapat dibatalkan.`,
                  );

                  if (!confirmed) {
                    return;
                  }

                  setFeedback(null);
                  deleteMutation.mutate(service.id);
                }}
              />
            );
          })}
        </section>
      )}
    </div>
  );
}
