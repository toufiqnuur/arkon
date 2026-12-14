"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";

import { StorageImage } from "@/components/ui/storage-image";
import {
  createDashboardService,
  deleteDashboardService,
  deleteDashboardServiceImages,
  updateDashboardService,
  updateDashboardServiceImages,
} from "@/features/services/queries/dashboard-queries";
import type {
  DashboardService,
  ServiceFormInput,
  ServiceFormValues,
} from "@/features/services/schema/dashboard-schema";
import { MAX_SERVICE_IMAGES, serviceFormSchema } from "@/features/services/schema/dashboard-schema";
import { prepareImage, validateImageFile } from "@/lib/storage/image";
import { uploadServiceImage } from "@/lib/storage/r2-client";

interface ServiceFormProps {
  service: DashboardService | null;
  onCancel: () => void;
  onSaved: (message: string) => void;
}

interface PendingImage {
  id: string;
  blob: Blob;
  previewUrl: string;
}

const fieldClassName =
  "w-full rounded-lg border border-line-strong bg-field px-3 py-2 text-sm text-ink outline-none transition focus:border-inverse focus:ring-2 focus:ring-track disabled:cursor-not-allowed disabled:bg-track";
const errorClassName = "mt-1 text-xs text-accent";

export function ServiceForm({ service, onCancel, onSaved }: ServiceFormProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const pendingImagesRef = useRef<PendingImage[]>([]);
  const [removedImageKeys, setRemovedImageKeys] = useState<string[]>([]);
  const [pendingImages, setPendingImages] = useState<PendingImage[]>([]);
  const [isPreparingImages, setIsPreparingImages] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ServiceFormInput, unknown, ServiceFormValues>({
    resolver: zodResolver(serviceFormSchema),
    defaultValues: {
      title: service?.title ?? "",
      description: service?.description ?? "",
      priceMin: service?.priceMin ?? null,
      priceMax: service?.priceMax ?? null,
      priceNote: service?.priceNote ?? "",
      durationNote: service?.durationNote ?? "",
      status: service?.status ?? "draft",
      sortOrder: service?.sortOrder ?? 0,
    },
  });

  useEffect(() => {
    pendingImagesRef.current = pendingImages;
  }, [pendingImages]);

  useEffect(() => {
    return () => {
      for (const image of pendingImagesRef.current) {
        URL.revokeObjectURL(image.previewUrl);
      }
    };
  }, []);

  const existingImages = (service?.images ?? []).filter(
    (image) => !removedImageKeys.includes(image.imageKey),
  );
  const totalImages = existingImages.length + pendingImages.length;
  const isBusy = isSubmitting || isPreparingImages;

  async function handleFiles(fileList: FileList | null) {
    if (!fileList || fileList.length === 0) {
      return;
    }

    const remainingSlots = Math.max(0, MAX_SERVICE_IMAGES - totalImages);
    const selectedFiles = Array.from(fileList).slice(0, remainingSlots);

    if (selectedFiles.length < fileList.length) {
      setErrorMessage(`Maksimal ${MAX_SERVICE_IMAGES} gambar per layanan.`);
    } else {
      setErrorMessage(null);
    }

    setIsPreparingImages(true);

    for (const file of selectedFiles) {
      try {
        validateImageFile(file);
        const blob = await prepareImage(file);

        setPendingImages((current) => [
          ...current,
          {
            id: crypto.randomUUID(),
            blob,
            previewUrl: URL.createObjectURL(blob),
          },
        ]);
      } catch (fileError) {
        setErrorMessage(
          fileError instanceof Error ? fileError.message : "Gambar layanan tidak valid.",
        );
      }
    }

    setIsPreparingImages(false);
  }

  function removeExistingImage(imageKey: string) {
    setRemovedImageKeys((current) => [...current, imageKey]);
  }

  function removePendingImage(id: string) {
    setPendingImages((current) => {
      const target = current.find((image) => image.id === id);

      if (target) {
        URL.revokeObjectURL(target.previewUrl);
      }

      return current.filter((image) => image.id !== id);
    });
  }

  return (
    <form
      onSubmit={handleSubmit(async (values) => {
        setErrorMessage(null);

        let serviceId = service?.id ?? null;
        let wasCreated = false;
        const uploadedKeys: string[] = [];

        try {
          if (serviceId) {
            await updateDashboardService(serviceId, values);
          } else {
            const created = await createDashboardService(values);
            serviceId = created.id;
            wasCreated = true;
          }

          for (const image of pendingImages) {
            const upload = await uploadServiceImage(image.blob, serviceId);
            uploadedKeys.push(upload.key);
          }

          const finalKeys = [...existingImages.map((image) => image.imageKey), ...uploadedKeys];

          await updateDashboardServiceImages(serviceId, finalKeys);

          onSaved(
            service
              ? `Layanan "${values.title}" berhasil diperbarui.`
              : `Layanan "${values.title}" berhasil ditambahkan.`,
          );
        } catch (error) {
          if (serviceId && uploadedKeys.length > 0) {
            await deleteDashboardServiceImages(serviceId, uploadedKeys).catch(() => undefined);
          }

          if (serviceId && wasCreated) {
            await deleteDashboardService(serviceId).catch(() => undefined);
          }

          setErrorMessage(error instanceof Error ? error.message : "Gagal menyimpan layanan.");
        }
      })}
      className="space-y-6 rounded-xl border border-line bg-field p-5 sm:p-6"
    >
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-ink">
          {service ? "Edit layanan" : "Tambah layanan"}
        </h1>
        <p className="mt-1 text-sm text-ink-subtle">
          Layanan berstatus aktif akan tampil pada halaman publik seniman.
        </p>
      </div>

      {errorMessage ? (
        <p role="alert" className="rounded-lg bg-track px-3 py-2 text-sm text-accent">
          {errorMessage}
        </p>
      ) : null}

      {service?.archivedAt ? (
        <p className="rounded-lg bg-track px-3 py-2 text-sm text-rating">
          Layanan ini berstatus arsip. Perubahan di sini tidak mengaktifkannya kembali — gunakan
          aksi Pulihkan.
        </p>
      ) : null}

      <div className="grid gap-5 sm:grid-cols-2">
        <label className="block text-sm font-medium text-ink sm:col-span-2">
          Nama layanan
          <input
            {...register("title")}
            aria-invalid={errors.title ? "true" : undefined}
            aria-describedby={errors.title ? "title-error" : undefined}
            className={`${fieldClassName} mt-1.5`}
            placeholder="Contoh: Batik Custom Premium"
          />
          {errors.title ? (
            <span id="title-error" className={errorClassName}>
              {errors.title.message}
            </span>
          ) : null}
        </label>

        <label className="block text-sm font-medium text-ink sm:col-span-2">
          Deskripsi
          <textarea
            {...register("description")}
            aria-invalid={errors.description ? "true" : undefined}
            aria-describedby={errors.description ? "description-error" : undefined}
            className={`${fieldClassName} mt-1.5 min-h-32 resize-y`}
            placeholder="Jelaskan layanan yang ditawarkan, material, proses, dan apa yang termasuk."
          />
          {errors.description ? (
            <span id="description-error" className={errorClassName}>
              {errors.description.message}
            </span>
          ) : null}
        </label>

        <label className="block text-sm font-medium text-ink">
          Harga minimum (Rp)
          <input
            type="number"
            inputMode="numeric"
            min={0}
            step={1000}
            {...register("priceMin", {
              setValueAs: (value) => (value === "" ? null : Number(value)),
            })}
            aria-invalid={errors.priceMin ? "true" : undefined}
            className={`${fieldClassName} mt-1.5`}
            placeholder="350000"
          />
          {errors.priceMin ? (
            <span className={errorClassName}>{errors.priceMin.message}</span>
          ) : null}
        </label>

        <label className="block text-sm font-medium text-ink">
          Harga maksimum (Rp)
          <input
            type="number"
            inputMode="numeric"
            min={0}
            step={1000}
            {...register("priceMax", {
              setValueAs: (value) => (value === "" ? null : Number(value)),
            })}
            aria-invalid={errors.priceMax ? "true" : undefined}
            className={`${fieldClassName} mt-1.5`}
            placeholder="1500000"
          />
          {errors.priceMax ? (
            <span className={errorClassName}>{errors.priceMax.message}</span>
          ) : null}
        </label>

        <label className="block text-sm font-medium text-ink sm:col-span-2">
          Catatan harga
          <input
            {...register("priceNote")}
            aria-invalid={errors.priceNote ? "true" : undefined}
            className={`${fieldClassName} mt-1.5`}
            placeholder="Contoh: Harga dihitung berdasarkan ukuran dan tingkat kompleksitas."
          />
          {errors.priceNote ? (
            <span className={errorClassName}>{errors.priceNote.message}</span>
          ) : null}
        </label>

        <label className="block text-sm font-medium text-ink">
          Estimasi durasi
          <input
            {...register("durationNote")}
            aria-invalid={errors.durationNote ? "true" : undefined}
            className={`${fieldClassName} mt-1.5`}
            placeholder="Contoh: 2–4 minggu"
          />
          {errors.durationNote ? (
            <span className={errorClassName}>{errors.durationNote.message}</span>
          ) : null}
        </label>

        <label className="block text-sm font-medium text-ink">
          Status
          <select {...register("status")} className={`${fieldClassName} mt-1.5`}>
            <option value="draft">Draft</option>
            <option value="active">Aktif</option>
          </select>
        </label>

        <label className="block text-sm font-medium text-ink">
          Urutan tampil
          <input
            type="number"
            inputMode="numeric"
            min={0}
            step={1}
            {...register("sortOrder", {
              setValueAs: (value) => (value === "" ? 0 : Number(value)),
            })}
            aria-invalid={errors.sortOrder ? "true" : undefined}
            className={`${fieldClassName} mt-1.5`}
          />
          {errors.sortOrder ? (
            <span className={errorClassName}>{errors.sortOrder.message}</span>
          ) : null}
        </label>
      </div>

      <section aria-labelledby="service-images-title" className="rounded-xl border border-line p-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 id="service-images-title" className="font-semibold text-ink">
              Gambar layanan
            </h2>
            <p className="mt-1 text-sm text-ink-subtle">
              JPEG, PNG, atau WebP maksimal 2 MB. Maksimal {MAX_SERVICE_IMAGES} gambar.
            </p>
          </div>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={isBusy || totalImages >= MAX_SERVICE_IMAGES}
            className="rounded-lg border border-line-strong px-3 py-2 text-sm font-medium text-ink-muted hover:bg-surface disabled:opacity-50"
          >
            {isPreparingImages ? "Memproses..." : "+ Tambah gambar"}
          </button>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          multiple
          onChange={(event) => {
            void handleFiles(event.target.files);
            event.target.value = "";
          }}
          className="hidden"
          aria-label="Pilih gambar layanan"
        />

        {totalImages > 0 ? (
          <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {existingImages.map((image) => (
              <li
                key={image.imageKey}
                className="group relative aspect-[4/3] overflow-hidden rounded-lg border border-line bg-track"
              >
                <StorageImage
                  src={image.imageUrl}
                  alt={`Gambar layanan ${service?.title ?? ""}`}
                  className="object-cover"
                  sizes="(max-width: 640px) 50vw, 200px"
                />
                <button
                  type="button"
                  onClick={() => removeExistingImage(image.imageKey)}
                  disabled={isBusy}
                  className="absolute top-1.5 right-1.5 rounded-lg bg-field/90 px-2 py-1 text-xs font-medium text-accent shadow-raise hover:bg-field disabled:opacity-50"
                >
                  Hapus
                </button>
              </li>
            ))}

            {pendingImages.map((image) => (
              <li
                key={image.id}
                className="relative aspect-[4/3] overflow-hidden rounded-lg border border-line bg-track"
              >
                <StorageImage
                  src={image.previewUrl}
                  alt="Pratinjau gambar layanan"
                  className="object-cover"
                  sizes="(max-width: 640px) 50vw, 200px"
                />
                <span className="absolute top-1.5 left-1.5 rounded-lg bg-inverse/80 px-2 py-1 text-xs font-medium text-ink-inverse">
                  Baru
                </span>
                <button
                  type="button"
                  onClick={() => removePendingImage(image.id)}
                  disabled={isBusy}
                  className="absolute top-1.5 right-1.5 rounded-lg bg-field/90 px-2 py-1 text-xs font-medium text-accent shadow-raise hover:bg-field disabled:opacity-50"
                >
                  Hapus
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-4 rounded-lg bg-surface px-3 py-2 text-sm text-ink-subtle">
            Belum ada gambar. Gambar pertama akan menjadi sampul layanan.
          </p>
        )}
      </section>

      <div className="flex flex-wrap justify-end gap-3 border-t border-line pt-5">
        <button
          type="button"
          onClick={onCancel}
          disabled={isBusy}
          className="rounded-lg border border-line-strong bg-field px-4 py-2 text-sm font-medium text-ink-muted hover:bg-surface disabled:cursor-not-allowed disabled:opacity-60"
        >
          Batal
        </button>
        <button
          type="submit"
          disabled={isBusy}
          aria-busy={isBusy}
          className="rounded-lg bg-inverse px-4 py-2 text-sm font-medium text-ink-inverse hover:bg-inverse disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isBusy ? "Menyimpan..." : service ? "Simpan perubahan" : "Simpan layanan"}
        </button>
      </div>
    </form>
  );
}
