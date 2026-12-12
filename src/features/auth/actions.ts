"use server";

import { eq } from "drizzle-orm";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { profileUpdateSchema, registrationRoleSchema } from "@/features/auth/schema";
import { auth } from "@/lib/auth/auth";
import { getSession } from "@/lib/auth/guards";
import { db } from "@/lib/db/client";
import { user as userTable } from "@/lib/db/schema";
import {
  buildStoragePublicUrl,
  deleteStorageObject,
  getManagedAvatarKey,
  getStorageObjectMetadata,
  isOwnedAvatarKey,
} from "@/lib/storage/r2-server";
import { allowedImageContentTypes, MAX_UPLOAD_BYTES } from "@/lib/storage/schema";

export type ProfileActionState =
  | { ok: true; message: string }
  | { ok: false; message: string; fields?: Record<string, string> };

export type AccountRoleActionState = {
  ok: boolean;
  message: string;
};

function readStringField(formData: FormData, field: string) {
  const value = formData.get(field);
  return typeof value === "string" ? value : "";
}

export async function logoutAction() {
  await auth.api.signOut({ headers: await headers() });
  return { ok: true } as const;
}

export async function selectAccountRoleAction(
  _previousState: AccountRoleActionState,
  formData: FormData,
): Promise<AccountRoleActionState> {
  const session = await getSession();

  if (!session) {
    redirect("/login");
  }

  if (session.user.role) {
    redirect(session.user.role === "artist" ? "/dashboard/panggung" : "/explore");
  }

  const parsedRole = registrationRoleSchema.safeParse(formData.get("role"));

  if (!parsedRole.success) {
    return {
      ok: false,
      message: "Pilih jenis akun yang valid.",
    };
  }

  try {
    await db
      .update(userTable)
      .set({ role: parsedRole.data })
      .where(eq(userTable.id, session.user.id));
  } catch {
    return {
      ok: false,
      message: "Jenis akun gagal disimpan. Silakan coba lagi.",
    };
  }

  redirect(parsedRole.data === "artist" ? "/dashboard/panggung" : "/explore");
}

export async function updateProfileAction(
  _previousState: ProfileActionState,
  formData: FormData,
): Promise<ProfileActionState> {
  const session = await getSession();

  if (!session) {
    return {
      ok: false,
      message: "Sesi tidak valid. Silakan masuk kembali.",
    };
  }

  const avatarAction = readStringField(formData, "avatarAction");
  const avatar =
    avatarAction === "upload"
      ? { action: avatarAction, key: readStringField(formData, "avatarKey") }
      : { action: avatarAction };

  const parsed = profileUpdateSchema.safeParse({
    name: readStringField(formData, "name"),
    avatar,
  });

  if (!parsed.success) {
    const fieldErrors = parsed.error.flatten().fieldErrors;
    const fields = Object.fromEntries(
      Object.entries(fieldErrors).flatMap(([field, messages]) => {
        const message = messages?.[0];
        return message ? [[field, message]] : [];
      }),
    );

    return {
      ok: false,
      message: "Periksa kembali data profil.",
      fields,
    };
  }

  let uploadedKey: string | null = null;

  if (parsed.data.avatar.action === "upload") {
    const { key } = parsed.data.avatar;

    if (!isOwnedAvatarKey(key, session.user.id)) {
      return {
        ok: false,
        message: "Avatar yang diunggah tidak valid.",
        fields: {
          avatar: "Avatar yang diunggah tidak valid.",
        },
      };
    }

    uploadedKey = key;

    try {
      const metadata = await getStorageObjectMetadata(key);
      const expectedContentType = key.endsWith(".png")
        ? "image/png"
        : key.endsWith(".webp")
          ? "image/webp"
          : "image/jpeg";
      const hasAllowedContentType =
        metadata.contentType !== null &&
        allowedImageContentTypes.includes(
          metadata.contentType as (typeof allowedImageContentTypes)[number],
        );

      if (
        !hasAllowedContentType ||
        metadata.contentType !== expectedContentType ||
        metadata.contentLength === null ||
        metadata.contentLength > MAX_UPLOAD_BYTES
      ) {
        await deleteStorageObject(key).catch(() => undefined);
        uploadedKey = null;

        return {
          ok: false,
          message: "File avatar tidak valid atau melebihi 2 MB.",
          fields: {
            avatar: "File avatar tidak valid atau melebihi 2 MB.",
          },
        };
      }
    } catch {
      await deleteStorageObject(key).catch(() => undefined);
      uploadedKey = null;

      return {
        ok: false,
        message: "File avatar tidak ditemukan di storage.",
        fields: {
          avatar: "File avatar tidak ditemukan di storage.",
        },
      };
    }
  }

  let currentImage: string | null = null;

  try {
    const currentUser = await db
      .select({ image: userTable.image })
      .from(userTable)
      .where(eq(userTable.id, session.user.id))
      .limit(1);
    currentImage = currentUser[0]?.image ?? null;
  } catch {
    if (uploadedKey) {
      await deleteStorageObject(uploadedKey).catch(() => undefined);
    }

    return {
      ok: false,
      message: "Profil gagal diperbarui. Silakan coba lagi.",
    };
  }

  const oldAvatarKey = getManagedAvatarKey(currentImage, session.user.id);
  const image =
    parsed.data.avatar.action === "upload"
      ? buildStoragePublicUrl(parsed.data.avatar.key)
      : parsed.data.avatar.action === "remove"
        ? null
        : undefined;

  try {
    await auth.api.updateUser({
      body: {
        name: parsed.data.name,
        ...(image !== undefined ? { image } : {}),
      },
      headers: await headers(),
    });
  } catch {
    if (uploadedKey) {
      await deleteStorageObject(uploadedKey).catch(() => undefined);
    }

    return {
      ok: false,
      message: "Profil gagal diperbarui. Silakan coba lagi.",
    };
  }

  if (oldAvatarKey && oldAvatarKey !== uploadedKey) {
    await deleteStorageObject(oldAvatarKey).catch(() => undefined);
  }

  return {
    ok: true,
    message: "Profil berhasil diperbarui.",
  };
}
