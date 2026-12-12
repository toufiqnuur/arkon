import "server-only";

import { eq } from "drizzle-orm";
import { cache } from "react";

import { accountProfileSchema, dashboardProfileSchema } from "@/features/auth/schema";
import { db } from "@/lib/db/client";
import { account, artistPages, user as userTable } from "@/lib/db/schema";

export const getAccountProfile = cache(async (userId: string) => {
  const [userRecord, accountRecords] = await Promise.all([
    db.select().from(userTable).where(eq(userTable.id, userId)).limit(1),
    db.select({ providerId: account.providerId }).from(account).where(eq(account.userId, userId)),
  ]);

  const profileUser = userRecord[0];

  if (!profileUser) {
    throw new Error("Pengguna tidak ditemukan.");
  }

  const providers = [...new Set(accountRecords.map(({ providerId }) => providerId))].sort();

  return accountProfileSchema.parse({
    user: {
      id: profileUser.id,
      name: profileUser.name,
      email: profileUser.email,
      emailVerified: profileUser.emailVerified,
      image: profileUser.image,
      role: profileUser.role,
      createdAt: profileUser.createdAt.toISOString(),
    },
    providers,
  });
});

export const getDashboardProfile = cache(async (userId: string) => {
  const [userRecord, accountRecords, artistPage] = await Promise.all([
    db.select().from(userTable).where(eq(userTable.id, userId)).limit(1),
    db.select({ providerId: account.providerId }).from(account).where(eq(account.userId, userId)),
    db
      .select({
        id: artistPages.id,
        slug: artistPages.slug,
        displayName: artistPages.displayName,
        isPublished: artistPages.isPublished,
      })
      .from(artistPages)
      .where(eq(artistPages.userId, userId))
      .limit(1),
  ]);

  const profileUser = userRecord[0];

  if (!profileUser) {
    throw new Error("Pengguna tidak ditemukan.");
  }

  const providers = [...new Set(accountRecords.map(({ providerId }) => providerId))].sort();

  return dashboardProfileSchema.parse({
    user: {
      id: profileUser.id,
      name: profileUser.name,
      email: profileUser.email,
      emailVerified: profileUser.emailVerified,
      image: profileUser.image,
      role: profileUser.role,
      createdAt: profileUser.createdAt.toISOString(),
    },
    providers,
    artistPage: artistPage[0] ?? null,
  });
});
