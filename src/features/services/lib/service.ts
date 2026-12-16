import "server-only";

import { and, asc, eq } from "drizzle-orm";
import { revalidateTag } from "next/cache";

import type { ServiceFormValues } from "@/features/services/schema/dashboard-schema";
import { CACHE_TAGS } from "@/lib/cache-tags";
import { db } from "@/lib/db/client";
import { artistPages, serviceImages, services } from "@/lib/db/schema";
import {
  buildStoragePublicUrl,
  deleteStorageObject,
  getStorageObjectMetadata,
  isOwnedServiceImageKey,
  isValidStoredImage,
} from "@/lib/storage/r2-server";

export class DashboardServiceNotFoundError extends Error {
  constructor() {
    super("Layanan tidak ditemukan.");
    this.name = "DashboardServiceNotFoundError";
  }
}

export class DashboardServiceStorageError extends Error {
  constructor() {
    super("Media layanan gagal dihapus dari storage.");
    this.name = "DashboardServiceStorageError";
  }
}

export class DashboardServiceValidationError extends Error {
  constructor(
    message: string,
    readonly field: string,
  ) {
    super(message);
    this.name = "DashboardServiceValidationError";
  }
}

async function findOwnedService(userId: string, serviceId: string) {
  const [service] = await db
    .select({ id: services.id, artistPageId: services.artistPageId })
    .from(services)
    .innerJoin(artistPages, eq(artistPages.id, services.artistPageId))
    .where(and(eq(services.id, serviceId), eq(artistPages.userId, userId)))
    .limit(1);

  if (!service) {
    throw new DashboardServiceNotFoundError();
  }

  return service;
}

async function findOwnedArtistPage(userId: string) {
  const [artistPage] = await db
    .select({ id: artistPages.id })
    .from(artistPages)
    .where(eq(artistPages.userId, userId))
    .limit(1);

  if (!artistPage) {
    throw new DashboardServiceValidationError(
      "Buat halaman artist sebelum menambahkan layanan.",
      "artistPageId",
    );
  }

  return artistPage;
}

async function validateServiceImageKey(key: string, serviceId: string) {
  if (!isOwnedServiceImageKey(key, serviceId)) {
    throw new DashboardServiceValidationError("Gambar layanan tidak valid.", "imageKeys");
  }

  const metadata = await getStorageObjectMetadata(key);

  if (!isValidStoredImage(key, metadata)) {
    await deleteStorageObject(key).catch(() => undefined);

    throw new DashboardServiceValidationError(
      "Gambar layanan tidak valid atau melebihi 2 MB.",
      "imageKeys",
    );
  }
}

export async function setDashboardServiceArchived(
  userId: string,
  serviceId: string,
  archived: boolean,
) {
  await findOwnedService(userId, serviceId);

  const archivedAt = archived ? new Date() : null;

  await db
    .update(services)
    .set({
      archivedAt,
      updatedAt: new Date(),
    })
    .where(eq(services.id, serviceId));

  revalidateTag(CACHE_TAGS.services, "max");
  revalidateTag(CACHE_TAGS.artists, "max");

  return {
    id: serviceId,
    archivedAt: archivedAt?.toISOString() ?? null,
  };
}

export async function deleteDashboardService(userId: string, serviceId: string) {
  await findOwnedService(userId, serviceId);

  const imageRows = await db
    .select({ imageKey: serviceImages.imageKey })
    .from(serviceImages)
    .where(eq(serviceImages.serviceId, serviceId));

  try {
    await Promise.all(imageRows.map(({ imageKey }) => deleteStorageObject(imageKey)));
  } catch {
    throw new DashboardServiceStorageError();
  }

  await db.delete(services).where(eq(services.id, serviceId));

  revalidateTag(CACHE_TAGS.services, "max");
  revalidateTag(CACHE_TAGS.artists, "max");

  return {
    id: serviceId,
    deleted: true as const,
  };
}

export async function createDashboardService(userId: string, input: ServiceFormValues) {
  const artistPage = await findOwnedArtistPage(userId);

  const [created] = await db
    .insert(services)
    .values({
      artistPageId: artistPage.id,
      title: input.title,
      description: input.description,
      priceMin: input.priceMin,
      priceMax: input.priceMax,
      priceNote: input.priceNote,
      durationNote: input.durationNote,
      status: input.status,
      sortOrder: input.sortOrder,
      updatedAt: new Date(),
    })
    .returning({ id: services.id });

  if (!created) {
    throw new Error("Layanan gagal dibuat.");
  }

  revalidateTag(CACHE_TAGS.services, "max");
  revalidateTag(CACHE_TAGS.artists, "max");

  return { id: created.id };
}

export async function updateDashboardService(
  userId: string,
  serviceId: string,
  input: ServiceFormValues,
) {
  await findOwnedService(userId, serviceId);

  const updatedAt = new Date();

  await db
    .update(services)
    .set({
      title: input.title,
      description: input.description,
      priceMin: input.priceMin,
      priceMax: input.priceMax,
      priceNote: input.priceNote,
      durationNote: input.durationNote,
      status: input.status,
      sortOrder: input.sortOrder,
      updatedAt,
    })
    .where(eq(services.id, serviceId));

  revalidateTag(CACHE_TAGS.services, "max");
  revalidateTag(CACHE_TAGS.artists, "max");

  return {
    id: serviceId,
    updatedAt: updatedAt.toISOString(),
  };
}

export async function replaceDashboardServiceImages(
  userId: string,
  serviceId: string,
  imageKeys: string[],
) {
  await findOwnedService(userId, serviceId);

  const uniqueKeys = [...new Set(imageKeys)];

  for (const key of uniqueKeys) {
    await validateServiceImageKey(key, serviceId);
  }

  const existingRows = await db
    .select({ id: serviceImages.id, imageKey: serviceImages.imageKey })
    .from(serviceImages)
    .where(eq(serviceImages.serviceId, serviceId));

  const existingKeys = new Set(existingRows.map((row) => row.imageKey));
  const nextKeys = new Set(uniqueKeys);
  const removedKeys = [...existingKeys].filter((key) => !nextKeys.has(key));

  await db.delete(serviceImages).where(eq(serviceImages.serviceId, serviceId));

  if (uniqueKeys.length > 0) {
    await db.insert(serviceImages).values(
      uniqueKeys.map((imageKey, index) => ({
        serviceId,
        imageKey,
        sortOrder: index,
      })),
    );
  }

  revalidateTag(CACHE_TAGS.services, "max");
  revalidateTag(CACHE_TAGS.artists, "max");

  for (const key of removedKeys) {
    await deleteStorageObject(key).catch(() => undefined);
  }

  const imageRows = await db
    .select({
      id: serviceImages.id,
      imageKey: serviceImages.imageKey,
      sortOrder: serviceImages.sortOrder,
    })
    .from(serviceImages)
    .where(eq(serviceImages.serviceId, serviceId))
    .orderBy(asc(serviceImages.sortOrder));

  return {
    id: serviceId,
    images: imageRows.map((row) => ({
      id: row.id,
      imageKey: row.imageKey,
      imageUrl: buildStoragePublicUrl(row.imageKey),
      sortOrder: row.sortOrder,
    })),
  };
}

export async function cleanupDashboardServiceImages(
  userId: string,
  serviceId: string,
  imageKeys: string[],
) {
  await findOwnedService(userId, serviceId);

  const existingRows = await db
    .select({ imageKey: serviceImages.imageKey })
    .from(serviceImages)
    .where(eq(serviceImages.serviceId, serviceId));

  const referencedKeys = new Set(existingRows.map((row) => row.imageKey));
  const deletedKeys: string[] = [];

  for (const key of [...new Set(imageKeys)]) {
    if (!isOwnedServiceImageKey(key, serviceId) || referencedKeys.has(key)) {
      continue;
    }

    await deleteStorageObject(key).catch(() => undefined);
    deletedKeys.push(key);
  }

  return {
    id: serviceId,
    deletedKeys,
  };
}
