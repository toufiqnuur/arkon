"use client";

import type { DashboardService } from "@/features/services/schema/dashboard-schema";
import { formatDate } from "@/lib/utils/format-date";
import { formatPriceRange } from "@/lib/utils/format-price";

interface DashboardServiceCardProps {
  service: DashboardService;
  isPending: boolean;
  onEdit: () => void;
  onArchive: () => void;
  onDelete: () => void;
}

function StatusBadge({ service }: { service: DashboardService }) {
  if (service.archivedAt !== null) {
    return (
      <span className="rounded-full bg-line px-2.5 py-1 text-xs font-medium text-ink-muted">
        Arsip
      </span>
    );
  }

  return (
    <span
      className={`rounded-full px-2.5 py-1 text-xs font-medium ${
        service.status === "active" ? "bg-track text-feature" : "bg-track text-rating"
      }`}
    >
      {service.status === "active" ? "Aktif" : "Draft"}
    </span>
  );
}

export function DashboardServiceCard({
  service,
  isPending,
  onEdit,
  onArchive,
  onDelete,
}: DashboardServiceCardProps) {
  const isArchived = service.archivedAt !== null;

  return (
    <article className="flex h-full flex-col rounded-xl border border-line bg-field p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="font-semibold text-ink">{service.title}</h2>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <StatusBadge service={service} />
            {isArchived ? (
              <span className="text-xs text-ink-subtle">
                Status awal: {service.status === "active" ? "Aktif" : "Draft"}
              </span>
            ) : null}
          </div>
        </div>
        <p className="shrink-0 text-sm font-semibold text-ink">{formatPriceRange(service)}</p>
      </div>

      <p className="mt-4 line-clamp-3 text-sm leading-6 text-ink-muted">{service.description}</p>

      <dl className="mt-4 grid grid-cols-2 gap-3 text-xs text-ink-subtle">
        <div>
          <dt>Durasi</dt>
          <dd className="mt-1 text-sm text-ink-muted">
            {service.durationNote ?? "Tidak ditentukan"}
          </dd>
        </div>
        <div>
          <dt>Gambar</dt>
          <dd className="mt-1 text-sm text-ink-muted">{service.imageCount} foto</dd>
        </div>
        <div>
          <dt>Dibuat</dt>
          <dd className="mt-1 text-sm text-ink-muted">{formatDate(service.createdAt)}</dd>
        </div>
        <div>
          <dt>Diperbarui</dt>
          <dd className="mt-1 text-sm text-ink-muted">{formatDate(service.updatedAt)}</dd>
        </div>
      </dl>

      <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-line pt-4">
        <button
          type="button"
          onClick={onEdit}
          disabled={isPending}
          className="rounded-lg border border-line-strong px-3 py-2 text-sm font-medium text-ink-muted hover:bg-surface disabled:opacity-50"
        >
          Edit
        </button>
        <button
          type="button"
          onClick={onArchive}
          disabled={isPending}
          className="rounded-lg border border-line-strong px-3 py-2 text-sm font-medium text-ink-muted hover:bg-surface disabled:opacity-50"
        >
          {isArchived ? "Pulihkan" : "Arsipkan"}
        </button>
        <button
          type="button"
          onClick={onDelete}
          disabled={isPending}
          className="rounded-lg px-3 py-2 text-sm font-medium text-accent hover:bg-track disabled:opacity-50"
        >
          Hapus
        </button>
      </div>
    </article>
  );
}
