"use client";

import { useEffect, useRef, useState, useTransition } from "react";

import { Avatar } from "@/components/ui/avatar";
import { ImageCropper } from "@/components/ui/image-cropper";
import { type ProfileActionState, updateProfileAction } from "@/features/auth/actions";
import { uploadAvatar } from "@/lib/storage/r2-client";
import { allowedImageContentTypes, MAX_UPLOAD_BYTES } from "@/lib/storage/schema";
import { getInitials } from "@/lib/utils/get-initials";

interface ProfileFormProfile {
  user: {
    name: string;
    email: string;
    image: string | null;
  };
}

interface ProfileFormProps {
  profile: ProfileFormProfile;
  onCancel: () => void;
  redirectTo?: string;
  description?: string;
}

const initialState: ProfileActionState = {
  ok: false,
  message: "",
};

export function ProfileForm({
  profile,
  onCancel,
  redirectTo = "/dashboard/profiles",
  description = "Perubahan ini akan tampil pada menu akun dan halaman profil seniman.",
}: ProfileFormProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [actionState, setActionState] = useState<ProfileActionState>(initialState);
  const [isPending, startTransition] = useTransition();
  const [isUploading, setIsUploading] = useState(false);
  const [cropFile, setCropFile] = useState<File | null>(null);
  const [croppedBlob, setCroppedBlob] = useState<Blob | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [removeAvatar, setRemoveAvatar] = useState(false);
  const [avatarError, setAvatarError] = useState<string | null>(null);

  useEffect(() => {
    if (actionState.ok) {
      window.location.assign(redirectTo);
    }
  }, [actionState, redirectTo]);

  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";

    if (!file) {
      return;
    }

    setAvatarError(null);

    if (
      !allowedImageContentTypes.includes(file.type as (typeof allowedImageContentTypes)[number])
    ) {
      setAvatarError("Format gambar harus JPEG, PNG, atau WebP.");
      return;
    }

    if (file.size > MAX_UPLOAD_BYTES) {
      setAvatarError("Ukuran file maksimal 2 MB.");
      return;
    }

    setRemoveAvatar(false);
    setCroppedBlob(null);
    setPreviewUrl(null);
    setCropFile(file);
  }

  function handleCropComplete(blob: Blob) {
    setCropFile(null);
    setCroppedBlob(blob);
    setPreviewUrl(URL.createObjectURL(blob));
    setRemoveAvatar(false);
    setAvatarError(null);
  }

  function resetAvatarChange() {
    setCroppedBlob(null);
    setPreviewUrl(null);
    setRemoveAvatar(false);
    setAvatarError(null);
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formElement = event.currentTarget;
    setActionState(initialState);
    setAvatarError(null);

    let avatarAction = "keep";
    let avatarKey = "";

    if (removeAvatar) {
      avatarAction = "remove";
    }

    if (croppedBlob) {
      setIsUploading(true);

      try {
        const upload = await uploadAvatar(croppedBlob);
        avatarAction = "upload";
        avatarKey = upload.key;
      } catch (uploadError) {
        setAvatarError(
          uploadError instanceof Error
            ? uploadError.message
            : "Gagal mengunggah avatar. Silakan coba lagi.",
        );
        setIsUploading(false);
        return;
      }

      setIsUploading(false);
    }

    const formData = new FormData(formElement);
    formData.set("avatarAction", avatarAction);
    formData.set("avatarKey", avatarKey);

    startTransition(async () => {
      const result = await updateProfileAction(initialState, formData);
      setActionState(result);
    });
  }

  if (cropFile) {
    return (
      <ImageCropper
        file={cropFile}
        onCancel={() => setCropFile(null)}
        onCrop={handleCropComplete}
      />
    );
  }

  const displayImage = removeAvatar ? null : (previewUrl ?? profile.user.image);
  const isBusy = isPending || isUploading;

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="rounded-xl border border-line bg-field p-5">
        <h2 className="font-semibold text-ink">Informasi dasar</h2>
        <p className="mt-1 text-sm text-ink-subtle">{description}</p>

        <div className="mt-5 space-y-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            <Avatar.Root className="inline-flex size-24 shrink-0 items-center justify-center overflow-hidden rounded-full bg-track text-2xl font-semibold text-ink-muted">
              {displayImage ? (
                <Avatar.Image
                  src={displayImage}
                  alt=""
                  width={96}
                  height={96}
                  className="size-full object-cover"
                />
              ) : null}
              <Avatar.Fallback className="flex size-full items-center justify-center">
                {getInitials(profile.user.name)}
              </Avatar.Fallback>
            </Avatar.Root>

            <div className="min-w-0">
              <p className="text-sm font-medium text-ink">Foto avatar</p>
              <p className="mt-1 text-xs text-ink-subtle">
                JPEG, PNG, atau WebP. Maksimal 2 MB. Area avatar dapat digeser dan di-crop.
              </p>

              <div className="mt-3 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={isBusy}
                  className="rounded-lg border border-line-strong px-3 py-2 text-sm font-medium text-ink-muted hover:bg-surface disabled:opacity-50"
                >
                  Edit / upload foto
                </button>

                {displayImage ? (
                  <button
                    type="button"
                    onClick={() => {
                      setRemoveAvatar(true);
                      setCroppedBlob(null);
                      setPreviewUrl(null);
                      setAvatarError(null);
                    }}
                    disabled={isBusy}
                    className="rounded-lg px-3 py-2 text-sm font-medium text-accent hover:bg-track disabled:opacity-50"
                  >
                    Hapus foto
                  </button>
                ) : null}

                {removeAvatar || previewUrl ? (
                  <button
                    type="button"
                    onClick={resetAvatarChange}
                    disabled={isBusy}
                    className="rounded-lg px-3 py-2 text-sm font-medium text-ink-muted hover:bg-surface disabled:opacity-50"
                  >
                    Batalkan perubahan
                  </button>
                ) : null}
              </div>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleFileChange}
                className="hidden"
                aria-label="Pilih foto avatar"
              />
            </div>
          </div>

          <div>
            <label htmlFor="profile-name" className="block text-sm font-medium text-ink-muted">
              Nama
            </label>
            <input
              id="profile-name"
              name="name"
              type="text"
              required
              minLength={2}
              maxLength={128}
              defaultValue={profile.user.name}
              aria-invalid={
                actionState.ok ? undefined : actionState.fields?.name ? "true" : undefined
              }
              aria-describedby={
                actionState.ok
                  ? undefined
                  : actionState.fields?.name
                    ? "profile-name-error"
                    : undefined
              }
              className="mt-1.5 w-full rounded-lg border border-line-strong px-3 py-2 text-sm outline-none focus:border-accent focus:ring-2 focus:ring-track"
            />
            {actionState.ok ? null : actionState.fields?.name ? (
              <p id="profile-name-error" role="alert" className="mt-1 text-xs text-accent">
                {actionState.fields.name}
              </p>
            ) : null}
          </div>

          <div>
            <label htmlFor="profile-email" className="block text-sm font-medium text-ink-muted">
              Email
            </label>
            <input
              id="profile-email"
              type="email"
              value={profile.user.email}
              readOnly
              disabled
              className="mt-1.5 w-full rounded-lg border border-line bg-surface px-3 py-2 text-sm text-ink-subtle"
            />
            <p className="mt-1 text-xs text-ink-subtle">
              Perubahan email memerlukan verifikasi dan belum tersedia pada halaman ini.
            </p>
          </div>
        </div>
      </div>

      {avatarError ? (
        <p
          role="alert"
          className="rounded-lg border border-line-strong bg-track px-4 py-3 text-sm text-accent"
        >
          {avatarError}
        </p>
      ) : null}

      {actionState.ok ? null : actionState.message ? (
        <p
          role="alert"
          className="rounded-lg border border-line-strong bg-track px-4 py-3 text-sm text-accent"
        >
          {actionState.message}
        </p>
      ) : null}

      <div className="flex items-center justify-end gap-3">
        <button
          type="button"
          onClick={onCancel}
          disabled={isBusy}
          className="rounded-lg border border-line-strong px-4 py-2 text-sm font-medium text-ink-muted hover:bg-surface disabled:opacity-50"
        >
          Batal
        </button>
        <button
          type="submit"
          disabled={isBusy}
          className="rounded-lg bg-inverse px-4 py-2 text-sm font-medium text-ink-inverse hover:bg-inverse disabled:opacity-50"
        >
          {isUploading ? "Mengunggah..." : isPending ? "Menyimpan..." : "Simpan perubahan"}
        </button>
      </div>
    </form>
  );
}
