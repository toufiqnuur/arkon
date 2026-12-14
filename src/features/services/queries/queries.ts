import "server-only";

import { asc, desc, eq } from "drizzle-orm";
import { cache } from "react";

import type { DashboardServicesData } from "@/features/services/schema/dashboard-schema";
import { dashboardServicesDataSchema } from "@/features/services/schema/dashboard-schema";
import { db } from "@/lib/db/client";
import { artistPages, serviceImages, services } from "@/lib/db/schema";
import { buildStoragePublicUrl } from "@/lib/storage/r2-server";

export const getDashboardServices = cache(
  async (userId: string, filter: "all" | "active" | "draft" | "archived") => {
    const artistRows = await db
      .select({
        id: artistPages.id,
        displayName: artistPages.displayName,
      })
      .from(artistPages)
      .where(eq(artistPages.userId, userId))
      .limit(1);

    const artist = artistRows[0];

    if (!artist) {
      return dashboardServicesDataSchema.parse({
        artist: null,
        totals: {
          all: 0,
          active: 0,
          draft: 0,
          archived: 0,
        },
        services: [],
      });
    }

    const [serviceRows, imageRows] = await Promise.all([
      db
        .select({
          id: services.id,
          title: services.title,
          description: services.description,
          priceMin: services.priceMin,
          priceMax: services.priceMax,
          priceNote: services.priceNote,
          durationNote: services.durationNote,
          status: services.status,
          archivedAt: services.archivedAt,
          sortOrder: services.sortOrder,
          createdAt: services.createdAt,
          updatedAt: services.updatedAt,
        })
        .from(services)
        .where(eq(services.artistPageId, artist.id))
        .orderBy(desc(services.updatedAt), desc(services.sortOrder)),
      db
        .select({
          id: serviceImages.id,
          serviceId: serviceImages.serviceId,
          imageKey: serviceImages.imageKey,
          sortOrder: serviceImages.sortOrder,
        })
        .from(serviceImages)
        .innerJoin(services, eq(services.id, serviceImages.serviceId))
        .where(eq(services.artistPageId, artist.id))
        .orderBy(asc(serviceImages.sortOrder)),
    ]);

    const imagesByService = new Map<
      string,
      Array<{ id: string; imageKey: string; imageUrl: string; sortOrder: number }>
    >();

    for (const image of imageRows) {
      const collection = imagesByService.get(image.serviceId) ?? [];

      collection.push({
        id: image.id,
        imageKey: image.imageKey,
        imageUrl: buildStoragePublicUrl(image.imageKey),
        sortOrder: image.sortOrder,
      });
      imagesByService.set(image.serviceId, collection);
    }
    const mappedServices = serviceRows.map((service) => ({
      id: service.id,
      title: service.title,
      description: service.description,
      priceMin: service.priceMin,
      priceMax: service.priceMax,
      priceNote: service.priceNote,
      durationNote: service.durationNote,
      status: service.status,
      archivedAt: service.archivedAt?.toISOString() ?? null,
      sortOrder: service.sortOrder,
      imageCount: imagesByService.get(service.id)?.length ?? 0,
      images: imagesByService.get(service.id) ?? [],
      createdAt: service.createdAt.toISOString(),
      updatedAt: service.updatedAt.toISOString(),
    }));
    const totals = {
      all: mappedServices.length,
      active: mappedServices.filter(
        (service) => service.status === "active" && service.archivedAt === null,
      ).length,
      draft: mappedServices.filter(
        (service) => service.status === "draft" && service.archivedAt === null,
      ).length,
      archived: mappedServices.filter((service) => service.archivedAt !== null).length,
    };
    const filteredServices = mappedServices.filter((service) => {
      if (filter === "active") {
        return service.status === "active" && service.archivedAt === null;
      }

      if (filter === "draft") {
        return service.status === "draft" && service.archivedAt === null;
      }

      if (filter === "archived") {
        return service.archivedAt !== null;
      }

      return true;
    });

    const data: DashboardServicesData = {
      artist: {
        id: artist.id,
        displayName: artist.displayName,
      },
      totals,
      services: filteredServices,
    };

    return dashboardServicesDataSchema.parse(data);
  },
);
