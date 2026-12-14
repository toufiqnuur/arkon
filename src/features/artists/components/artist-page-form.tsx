"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useRef, useState } from "react";
import { Controller, useForm } from "react-hook-form";

import { Avatar } from "@/components/ui/avatar";
import { ImageCropper } from "@/components/ui/image-cropper";
import { StorageImage } from "@/components/ui/storage-image";
import { deleteArtistMediaUpload } from "@/features/artists/queries/dashboard-queries";
import type {
  ArtistPageCategory,
  DashboardArtistPage,
  UpdateArtistPageInput,
  UpdateArtistPageValues,
} from "@/features/artists/schema/dashboard-schema";
import { updateArtistPageSchema } from "@/features/artists/schema/dashboard-schema";
import { useWilayahOptions } from "@/features/artists/use-wilayah-options";
import { prepareImage, validateImageFile } from "@/lib/storage/image";
import { uploadArtistBanner, uploadArtistLogo } from "@/lib/storage/r2-client";
import { getInitials } from "@/lib/utils/get-initials";

interface ArtistPageFormProps {
  page: DashboardArtistPage | null;
  categories: ArtistPageCategory[];
  submitting: boolean;
  errorMessage: string | null;
  onSubmit: (values: UpdateArtistPageValues) => Promise<void>;
  onCancel: () => void;
}

const fieldClassName =
  "w-full rounded-lg border border-line-strong bg-field px-3 py-2 text-sm text-ink outline-none transition focus:border-inverse focus:ring-2 focus:ring-track disabled:cursor-not-allowed disabled:bg-track";
const errorClassName = "mt-1 text-xs text-accent";

export function ArtistPageForm({
  page,
  categories,
  submitting,
  errorMessage,
  onSubmit,
  onCancel,
}: ArtistPageFormProps) {
  const logoInputRef = useRef<HTMLInputElement>(null);
  const bannerInputRef = useRef<HTMLInputElement>(null);
  const [logoCropFile, setLogoCropFile] = useState<File | null>(null);
  const [logoBlob, setLogoBlob] = useState<Blob | null>(null);
  const [logoPreviewUrl, setLogoPreviewUrl] = useState<string | null>(null);
  const [bannerBlob, setBannerBlob] = useState<Blob | null>(null);
  const [bannerPreviewUrl, setBannerPreviewUrl] = useState<string | null>(null);
  const [isPreparingBanner, setIsPreparingBanner] = useState(false);
  const [mediaError, setMediaError] = useState<string | null>(null);

  const {
    register,
    control,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<UpdateArtistPageInput, unknown, UpdateArtistPageValues>({
    resolver: zodResolver(updateArtistPageSchema),
    defaultValues: {
      slug: page?.slug ?? "",
      displayName: page?.displayName ?? "",
      tagline: page?.tagline ?? "",
      about: page?.about ?? "",
      logoKey: page?.logoKey ?? null,
      bannerKey: page?.bannerKey ?? null,
      categoryId: page?.categoryId ?? "",
      city: page?.city ?? "",
      region: page?.region ?? "",
      isPublished: page?.isPublished ?? false,
    },
  });

  const selectedRegion = watch("region") ?? "";
  const selectedCity = watch("city") ?? "";
  const logoKey = watch("logoKey");
  const bannerKey = watch("bannerKey");
  const {
    provinces,
    regencies,
    isLoadingProvinces,
    isLoadingRegencies,
    errorMessage: wilayahErrorMessage,
  } = useWilayahOptions(selectedRegion);
  const isBusy = submitting || isSubmitting || isPreparingBanner;

  useEffect(() => {
    return () => {
      if (logoPreviewUrl) {
        URL.revokeObjectURL(logoPreviewUrl);
      }
    };
  }, [logoPreviewUrl]);

  useEffect(() => {
    return () => {
      if (bannerPreviewUrl) {
        URL.revokeObjectURL(bannerPreviewUrl);
      }
    };
  }, [bannerPreviewUrl]);

  function handleLogoFile(file: File | undefined) {
    if (!file) {
      return;
    }

    try {
      validateImageFile(file);
      setMediaError(null);
      setLogoCropFile(file);
    } catch (fileError) {
      setMediaError(fileError instanceof Error ? fileError.message : "File logo tidak valid.");
    }
  }

  function handleLogoCrop(blob: Blob) {
    setLogoCropFile(null);
    setLogoBlob(blob);
    setLogoPreviewUrl(URL.createObjectURL(blob));
    setValue("logoKey", null, { shouldDirty: true });
  }

  async function handleBannerFile(file: File | undefined) {
    if (!file) {
      return;
    }

    try {
      validateImageFile(file);
      setMediaError(null);
      setIsPreparingBanner(true);
      const blob = await prepareImage(file);
      setBannerBlob(blob);
      setBannerPreviewUrl(URL.createObjectURL(blob));
      setValue("bannerKey", null, { shouldDirty: true });
    } catch (fileError) {
      setMediaError(fileError instanceof Error ? fileError.message : "File banner tidak valid.");
    } finally {
      setIsPreparingBanner(false);
    }
  }

  function resetLogoChange() {
    setLogoBlob(null);
    setLogoPreviewUrl(null);
    setValue("logoKey", page?.logoKey ?? null, { shouldDirty: true });
  }

  function resetBannerChange() {
    setBannerBlob(null);
    setBannerPreviewUrl(null);
    setValue("bannerKey", page?.bannerKey ?? null, { shouldDirty: true });
  }

  if (logoCropFile) {
    return (
      <ImageCropper
        file={logoCropFile}
        title="Crop logo"
        description="Geser foto dan gunakan slider zoom untuk mengatur area logo lingkaran."
        zoomId="artist-logo-zoom"
        canvasLabel="Area crop logo"
        onCancel={() => setLogoCropFile(null)}
        onCrop={handleLogoCrop}
      />
    );
  }

  const logoDisplayUrl = logoPreviewUrl ?? (logoKey ? page?.logoUrl : null);
  const bannerDisplayUrl = bannerPreviewUrl ?? (bannerKey ? page?.bannerUrl : null);

  return (
    <form
      onSubmit={handleSubmit(async (values) => {
        const uploadedKeys: string[] = [];
        let nextLogoKey = values.logoKey;
        let nextBannerKey = values.bannerKey;

        try {
          if (logoBlob) {
            const upload = await uploadArtistLogo(logoBlob);
            nextLogoKey = upload.key;
            uploadedKeys.push(upload.key);
          }

          if (bannerBlob) {
            const upload = await uploadArtistBanner(bannerBlob);
            nextBannerKey = upload.key;
            uploadedKeys.push(upload.key);
          }

          await onSubmit({
            ...values,
            logoKey: nextLogoKey,
            bannerKey: nextBannerKey,
          });
        } catch (submitError) {
          await Promise.all(
            uploadedKeys.map((key) => deleteArtistMediaUpload(key).catch(() => undefined)),
          );
          setMediaError(
            submitError instanceof Error ? submitError.message : "Media halaman gagal disimpan.",
          );
        }
      })}
      className="space-y-6 rounded-xl border border-line bg-field p-5 sm:p-6"
    >
      <div>
        <h2 className="font-semibold text-ink">Informasi halaman</h2>
        <p className="mt-1 text-sm text-ink-subtle">
          Perubahan ini akan tampil pada halaman publik seniman.
        </p>
      </div>

      {errorMessage ? (
        <p role="alert" className="rounded-lg bg-track px-3 py-2 text-sm text-accent">
          {errorMessage}
        </p>
      ) : null}

      {mediaError ? (
        <p role="alert" className="rounded-lg bg-track px-3 py-2 text-sm text-accent">
          {mediaError}
        </p>
      ) : null}

      <section aria-labelledby="artist-media-title" className="rounded-xl border border-line p-4">
        <div>
          <h3 id="artist-media-title" className="font-semibold text-ink">
            Media halaman
          </h3>
          <p className="mt-1 text-sm text-ink-subtle">
            Gunakan JPEG, PNG, atau WebP maksimal 2 MB. Logo dapat digeser dan di-crop.
          </p>
        </div>

        {!page ? (
          <p className="mt-4 rounded-lg bg-track px-3 py-2 text-sm text-rating">
            Simpan halaman terlebih dahulu sebelum mengunggah logo atau banner.
          </p>
        ) : (
          <div className="mt-4 grid gap-4 lg:grid-cols-2">
            <div className="rounded-lg border border-line p-4">
              <div className="flex items-start gap-4">
                <Avatar.Root className="inline-flex size-20 shrink-0 items-center justify-center overflow-hidden rounded-full bg-track text-lg font-semibold text-ink-muted">
                  {logoDisplayUrl ? (
                    <Avatar.Image
                      src={logoDisplayUrl}
                      alt=""
                      width={80}
                      height={80}
                      className="size-full object-cover"
                    />
                  ) : null}
                  <Avatar.Fallback className="flex size-full items-center justify-center">
                    {getInitials(page.displayName)}
                  </Avatar.Fallback>
                </Avatar.Root>

                <div className="min-w-0">
                  <p className="text-sm font-medium text-ink">Logo</p>
                  <p className="mt-1 text-xs text-ink-subtle">Area lingkaran 512 × 512 px.</p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => logoInputRef.current?.click()}
                      disabled={isBusy}
                      className="rounded-lg border border-line-strong px-3 py-2 text-sm font-medium text-ink-muted hover:bg-surface disabled:opacity-50"
                    >
                      {logoDisplayUrl ? "Ganti logo" : "Upload logo"}
                    </button>
                    {logoDisplayUrl ? (
                      <button
                        type="button"
                        onClick={() => {
                          resetLogoChange();
                          setValue("logoKey", null, { shouldDirty: true });
                        }}
                        disabled={isBusy}
                        className="rounded-lg px-3 py-2 text-sm font-medium text-accent hover:bg-track disabled:opacity-50"
                      >
                        Hapus
                      </button>
                    ) : null}
                  </div>
                </div>
              </div>
              <input
                ref={logoInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={(event) => {
                  handleLogoFile(event.target.files?.[0]);
                  event.target.value = "";
                }}
                className="hidden"
                aria-label="Pilih file logo"
              />
            </div>

            <div className="rounded-lg border border-line p-4">
              <div className="relative aspect-[3/1] overflow-hidden rounded-lg bg-track">
                {bannerDisplayUrl ? (
                  <StorageImage
                    src={bannerDisplayUrl}
                    alt="Preview banner"
                    className="object-cover"
                    sizes="(max-width: 1024px) 100vw, 50vw"
                  />
                ) : (
                  <div className="flex size-full items-center justify-center text-xs text-ink-subtle">
                    Belum ada banner
                  </div>
                )}
              </div>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                <p className="text-sm font-medium text-ink">Banner</p>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => bannerInputRef.current?.click()}
                    disabled={isBusy}
                    className="rounded-lg border border-line-strong px-3 py-2 text-sm font-medium text-ink-muted hover:bg-surface disabled:opacity-50"
                  >
                    {isPreparingBanner
                      ? "Memproses..."
                      : bannerDisplayUrl
                        ? "Ganti banner"
                        : "Upload banner"}
                  </button>
                  {bannerDisplayUrl ? (
                    <button
                      type="button"
                      onClick={() => {
                        resetBannerChange();
                        setValue("bannerKey", null, { shouldDirty: true });
                      }}
                      disabled={isBusy}
                      className="rounded-lg px-3 py-2 text-sm font-medium text-accent hover:bg-track disabled:opacity-50"
                    >
                      Hapus
                    </button>
                  ) : null}
                </div>
              </div>
              <input
                ref={bannerInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={(event) => {
                  void handleBannerFile(event.target.files?.[0]);
                  event.target.value = "";
                }}
                className="hidden"
                aria-label="Pilih file banner"
              />
            </div>
          </div>
        )}
      </section>

      <div className="grid gap-5 sm:grid-cols-2">
        <label className="block text-sm font-medium text-ink">
          Nama seniman
          <input
            {...register("displayName")}
            aria-invalid={errors.displayName ? "true" : undefined}
            aria-describedby={errors.displayName ? "displayName-error" : undefined}
            className={`${fieldClassName} mt-1.5`}
            placeholder="Contoh: Siti Wulandari"
          />
          {errors.displayName ? (
            <span id="displayName-error" className={errorClassName}>
              {errors.displayName.message}
            </span>
          ) : null}
        </label>

        <label className="block text-sm font-medium text-ink">
          Slug URL
          <input
            {...register("slug")}
            aria-invalid={errors.slug ? "true" : undefined}
            aria-describedby={errors.slug ? "slug-error" : "slug-help"}
            className={`${fieldClassName} mt-1.5`}
            placeholder="siti-wulandari"
          />
          {errors.slug ? (
            <span id="slug-error" className={errorClassName}>
              {errors.slug.message}
            </span>
          ) : (
            <span id="slug-help" className="mt-1 block text-xs text-ink-subtle">
              Gunakan huruf kecil, angka, dan tanda hubung.
            </span>
          )}
        </label>

        <label className="block text-sm font-medium text-ink sm:col-span-2">
          Tagline
          <input
            {...register("tagline")}
            aria-invalid={errors.tagline ? "true" : undefined}
            className={`${fieldClassName} mt-1.5`}
            placeholder="Deskripsi singkat tentang expertise Anda"
          />
          {errors.tagline ? <span className={errorClassName}>{errors.tagline.message}</span> : null}
        </label>

        <label className="block text-sm font-medium text-ink sm:col-span-2">
          Tentang seniman
          <textarea
            {...register("about")}
            aria-invalid={errors.about ? "true" : undefined}
            className={`${fieldClassName} mt-1.5 min-h-32 resize-y`}
            placeholder="Ceritakan pengalaman, proses kerja, dan specialties Anda."
          />
          {errors.about ? <span className={errorClassName}>{errors.about.message}</span> : null}
        </label>

        <label className="block text-sm font-medium text-ink">
          Kategori
          <select
            {...register("categoryId")}
            aria-invalid={errors.categoryId ? "true" : undefined}
            className={`${fieldClassName} mt-1.5`}
          >
            <option value="">Tanpa kategori</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
          {errors.categoryId ? (
            <span className={errorClassName}>{errors.categoryId.message}</span>
          ) : null}
        </label>

        <Controller
          control={control}
          name="region"
          render={({ field }) => (
            <label className="block text-sm font-medium text-ink">
              Provinsi / region
              <select
                {...field}
                value={field.value ?? ""}
                disabled={isLoadingProvinces}
                aria-busy={isLoadingProvinces}
                aria-invalid={errors.region ? "true" : undefined}
                onChange={(event) => {
                  field.onChange(event.target.value);
                  setValue("city", "", {
                    shouldDirty: true,
                    shouldValidate: true,
                  });
                }}
                className={`${fieldClassName} mt-1.5`}
              >
                <option value="">
                  {isLoadingProvinces ? "Memuat provinsi..." : "Pilih provinsi"}
                </option>
                {selectedRegion &&
                !provinces.some((province) => province.name === selectedRegion) ? (
                  <option value={selectedRegion}>{selectedRegion} (tidak ditemukan)</option>
                ) : null}
                {provinces.map((province) => (
                  <option key={province.code} value={province.name}>
                    {province.name}
                  </option>
                ))}
              </select>
              {errors.region ? (
                <span className={errorClassName}>{errors.region.message}</span>
              ) : null}
            </label>
          )}
        />

        <Controller
          control={control}
          name="city"
          render={({ field }) => (
            <label className="block text-sm font-medium text-ink">
              Kabupaten / kota
              <select
                {...field}
                value={field.value ?? ""}
                disabled={!selectedRegion || isLoadingRegencies}
                aria-busy={isLoadingRegencies}
                aria-invalid={errors.city ? "true" : undefined}
                onChange={(event) => field.onChange(event.target.value)}
                className={`${fieldClassName} mt-1.5`}
              >
                <option value="">
                  {!selectedRegion
                    ? "Pilih provinsi terlebih dahulu"
                    : isLoadingRegencies
                      ? "Memuat kabupaten/kota..."
                      : "Pilih kabupaten/kota"}
                </option>
                {selectedCity && !regencies.some((regency) => regency.name === selectedCity) ? (
                  <option value={selectedCity}>{selectedCity} (tidak ditemukan)</option>
                ) : null}
                {regencies.map((regency) => (
                  <option key={regency.code} value={regency.name}>
                    {regency.name}
                  </option>
                ))}
              </select>
              {errors.city ? <span className={errorClassName}>{errors.city.message}</span> : null}
            </label>
          )}
        />

        {wilayahErrorMessage ? (
          <p role="alert" className="text-xs text-accent sm:col-span-2">
            {wilayahErrorMessage}
          </p>
        ) : null}

        <label className="flex items-start gap-3 rounded-lg border border-line bg-surface p-4 text-sm sm:col-span-2">
          <input
            type="checkbox"
            {...register("isPublished")}
            className="mt-0.5 size-4 rounded border-line-strong"
          />
          <span>
            <span className="block font-medium text-ink">Publikasikan halaman</span>
            <span className="mt-0.5 block text-xs text-ink-subtle">
              Jika aktif, halaman dapat ditemukan melalui direktori seniman.
            </span>
          </span>
        </label>
      </div>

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
          {isBusy ? "Menyimpan..." : "Simpan perubahan"}
        </button>
      </div>
    </form>
  );
}
