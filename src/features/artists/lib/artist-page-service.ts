import "server-only";

import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { eq } from "drizzle-orm";
import { revalidateTag } from "next/cache";
import { getDashboardArtistPage } from "@/features/artists/queries/queries";
import type {
  DashboardArtistPageData,
  UpdateArtistPageValues,
} from "@/features/artists/schema/dashboard-schema";
import { wilayahDataSchema } from "@/features/artists/schema/wilayah-schema";
import { CACHE_TAGS } from "@/lib/cache-tags";
import { db } from "@/lib/db/client";
import { getPostgresErrorCode } from "@/lib/db/postgres-error";
import { artistPages, categories } from "@/lib/db/schema";
import {
  deleteStorageObject,
  getStorageObjectMetadata,
  isOwnedArtistMediaKey,
} from "@/lib/storage/r2-server";
import { allowedImageContentTypes, MAX_UPLOAD_BYTES } from "@/lib/storage/schema";

export class ArtistPageValidationError extends Error {
  constructor(
    message: string,
    readonly field: string,
  ) {
    super(message);
    this.name = "ArtistPageValidationError";
  }
}

export class ArtistPageConflictError extends Error {
  constructor(
    message: string,
    readonly field: string,
  ) {
    super(message);
    this.name = "ArtistPageConflictError";
  }
}

async function loadWilayahData(relativePath: string) {
  const filePath = resolve(process.cwd(), "public/data/wilayah", relativePath);
  const rawJson = await readFile(filePath, "utf8");
  const payload: unknown = JSON.parse(rawJson);

  return wilayahDataSchema.parse(payload);
}

async function validateLocation(region: string | null, city: string | null) {
  if (region === null && city === null) {
    return;
  }

  if (region === null) {
    throw new ArtistPageValidationError("Pilih provinsi terlebih dahulu.", "city");
  }

  if (city === null) {
    throw new ArtistPageValidationError("Pilih kabupaten/kota terlebih dahulu.", "city");
  }

  const provinces = await loadWilayahData("provinces.json");
  const province = provinces.data.find((item) => item.name === region);

  if (!province) {
    throw new ArtistPageValidationError("Provinsi tidak valid.", "region");
  }

  const regencies = await loadWilayahData(`regencies/${province.code}.json`);
  const regency = regencies.data.find((item) => item.name === city);

  if (!regency) {
    throw new ArtistPageValidationError(
      "Kabupaten/kota tidak sesuai dengan provinsi yang dipilih.",
      "city",
    );
  }
}

function getExpectedContentType(key: string) {
  if (key.endsWith(".png")) {
    return "image/png";
  }

  if (key.endsWith(".webp")) {
    return "image/webp";
  }

  return "image/jpeg";
}

async function validateArtistMedia(
  key: string,
  artistPageId: string,
  purpose: "artist-logo" | "artist-banner",
  field: "logoKey" | "bannerKey",
) {
  if (!isOwnedArtistMediaKey(key, artistPageId, purpose)) {
    throw new ArtistPageValidationError("Media halaman tidak valid.", field);
  }

  try {
    const metadata = await getStorageObjectMetadata(key);
    const hasAllowedContentType =
      metadata.contentType !== null &&
      allowedImageContentTypes.includes(
        metadata.contentType as (typeof allowedImageContentTypes)[number],
      );

    if (
      !hasAllowedContentType ||
      metadata.contentType !== getExpectedContentType(key) ||
      metadata.contentLength === null ||
      metadata.contentLength > MAX_UPLOAD_BYTES
    ) {
      throw new ArtistPageValidationError(
        "File media halaman tidak valid atau melebihi 2 MB.",
        field,
      );
    }
  } catch (error) {
    await deleteStorageObject(key).catch(() => undefined);

    if (error instanceof ArtistPageValidationError) {
      throw error;
    }

    throw new ArtistPageValidationError("File media halaman tidak ditemukan di storage.", field);
  }
}

export async function updateDashboardArtistPage(
  userId: string,
  input: UpdateArtistPageValues,
): Promise<DashboardArtistPageData> {
  await validateLocation(input.region, input.city);

  if (input.categoryId !== null) {
    const [category] = await db
      .select({ id: categories.id })
      .from(categories)
      .where(eq(categories.id, input.categoryId))
      .limit(1);

    if (!category) {
      throw new ArtistPageValidationError("Kategori yang dipilih tidak tersedia.", "categoryId");
    }
  }

  const [existingPage] = await db
    .select({
      id: artistPages.id,
      logoKey: artistPages.logoKey,
      bannerKey: artistPages.bannerKey,
    })
    .from(artistPages)
    .where(eq(artistPages.userId, userId))
    .limit(1);

  const oldLogoKey = existingPage?.logoKey ?? null;
  const oldBannerKey = existingPage?.bannerKey ?? null;
  const newLogoKey = input.logoKey !== oldLogoKey ? input.logoKey : null;
  const newBannerKey = input.bannerKey !== oldBannerKey ? input.bannerKey : null;

  if (newLogoKey !== null) {
    if (!existingPage) {
      throw new ArtistPageValidationError(
        "Buat halaman artist sebelum mengunggah logo.",
        "logoKey",
      );
    }

    await validateArtistMedia(newLogoKey, existingPage.id, "artist-logo", "logoKey");
  }

  if (newBannerKey !== null) {
    if (!existingPage) {
      throw new ArtistPageValidationError(
        "Buat halaman artist sebelum mengunggah banner.",
        "bannerKey",
      );
    }

    await validateArtistMedia(newBannerKey, existingPage.id, "artist-banner", "bannerKey");
  }

  const values = {
    slug: input.slug,
    displayName: input.displayName,
    tagline: input.tagline,
    about: input.about,
    logoKey: input.logoKey,
    bannerKey: input.bannerKey,
    categoryId: input.categoryId,
    city: input.city,
    region: input.region,
    isPublished: input.isPublished,
    updatedAt: new Date(),
  };

  try {
    if (existingPage) {
      await db.update(artistPages).set(values).where(eq(artistPages.id, existingPage.id));
    } else {
      await db.insert(artistPages).values({
        userId,
        ...values,
      });
    }
  } catch (error) {
    if (newLogoKey) {
      await deleteStorageObject(newLogoKey).catch(() => undefined);
    }

    if (newBannerKey) {
      await deleteStorageObject(newBannerKey).catch(() => undefined);
    }

    const errorCode = getPostgresErrorCode(error);

    if (errorCode === "23505") {
      throw new ArtistPageConflictError("Slug tersebut sudah digunakan.", "slug");
    }

    if (errorCode === "23503") {
      throw new ArtistPageValidationError("Kategori yang dipilih tidak tersedia.", "categoryId");
    }

    throw error;
  }

  if (oldLogoKey && oldLogoKey !== input.logoKey) {
    await deleteStorageObject(oldLogoKey).catch(() => undefined);
  }

  if (oldBannerKey && oldBannerKey !== input.bannerKey) {
    await deleteStorageObject(oldBannerKey).catch(() => undefined);
  }

  revalidateTag(CACHE_TAGS.artists, "max");

  return getDashboardArtistPage(userId);
}
