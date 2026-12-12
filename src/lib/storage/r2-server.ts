import "server-only";

import { randomUUID } from "node:crypto";
import {
  DeleteObjectCommand,
  HeadObjectCommand,
  ListObjectsV2Command,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

import { env } from "@/lib/config/env";
import { allowedImageContentTypes, MAX_BUCKET_BYTES, MAX_UPLOAD_BYTES } from "@/lib/storage/schema";

const storageClient = new S3Client({
  endpoint: env.AWS_ENDPOINT_URL_S3,
  region: env.AWS_REGION,
  forcePathStyle: true,
  credentials: {
    accessKeyId: env.AWS_ACCESS_KEY_ID,
    secretAccessKey: env.AWS_SECRET_ACCESS_KEY,
  },
});

const publicBaseUrl =
  `${env.AWS_ENDPOINT_URL_S3.replace(/\/$/, "")}/${env.AWS_BUCKET_NAME}`.replace(/\/$/, "");

export function buildStoragePublicUrl(key: string) {
  return `${publicBaseUrl}/${key}`;
}

function getFileExtension(contentType: string) {
  return contentType === "image/png" ? "png" : contentType === "image/webp" ? "webp" : "jpg";
}

export function createAvatarStorageKey(userId: string, contentType: string) {
  return `avatars/${userId}/${randomUUID()}.${getFileExtension(contentType)}`;
}

export function createArtistMediaStorageKey(
  artistPageId: string,
  purpose: "artist-logo" | "artist-banner",
  contentType: string,
) {
  const directory = purpose === "artist-logo" ? "logo" : "banner";
  return `artist-pages/${artistPageId}/${directory}/${randomUUID()}.${getFileExtension(contentType)}`;
}

export function isOwnedArtistMediaKey(
  key: string,
  artistPageId: string,
  purpose: "artist-logo" | "artist-banner",
) {
  const directory = purpose === "artist-logo" ? "logo" : "banner";
  return key.startsWith(`artist-pages/${artistPageId}/${directory}/`);
}

export function createServiceImageStorageKey(serviceId: string, contentType: string) {
  return `services/${serviceId}/images/${randomUUID()}.${getFileExtension(contentType)}`;
}

export function isOwnedServiceImageKey(key: string, serviceId: string) {
  return key.startsWith(`services/${serviceId}/images/`);
}

export function isOwnedAvatarKey(key: string, userId: string) {
  return key.startsWith(`avatars/${userId}/`);
}

export function getManagedAvatarKey(imageUrl: string | null, userId: string) {
  if (!imageUrl) {
    return null;
  }

  const prefix = `${publicBaseUrl}/avatars/${userId}/`;

  if (!imageUrl.startsWith(prefix)) {
    return null;
  }

  return `avatars/${userId}/${imageUrl.slice(prefix.length)}`;
}

export async function createPresignedUpload(input: {
  key: string;
  contentType: string;
  contentLength: number;
}) {
  const command = new PutObjectCommand({
    Bucket: env.AWS_BUCKET_NAME,
    Key: input.key,
    ContentType: input.contentType,
    ContentLength: input.contentLength,
  });

  const expiresIn = 300;
  const uploadUrl = await getSignedUrl(storageClient, command, { expiresIn });

  return {
    uploadUrl,
    key: input.key,
    publicUrl: buildStoragePublicUrl(input.key),
    expiresIn,
  };
}

export async function getStorageObjectMetadata(key: string) {
  const response = await storageClient.send(
    new HeadObjectCommand({
      Bucket: env.AWS_BUCKET_NAME,
      Key: key,
    }),
  );

  return {
    contentType: response.ContentType ?? null,
    contentLength: response.ContentLength ?? null,
  };
}

export async function getStorageUsage() {
  let totalBytes = 0;
  let continuationToken: string | undefined;

  do {
    const response = await storageClient.send(
      new ListObjectsV2Command({
        Bucket: env.AWS_BUCKET_NAME,
        ContinuationToken: continuationToken,
      }),
    );

    for (const object of response.Contents ?? []) {
      totalBytes += object.Size ?? 0;
    }

    continuationToken = response.IsTruncated ? response.NextContinuationToken : undefined;
  } while (continuationToken);

  return totalBytes;
}

export async function deleteStorageObject(key: string) {
  await storageClient.send(
    new DeleteObjectCommand({
      Bucket: env.AWS_BUCKET_NAME,
      Key: key,
    }),
  );
}

export function canStoreAdditionalBytes(currentUsage: number, incomingBytes: number) {
  return currentUsage + incomingBytes <= MAX_BUCKET_BYTES;
}

export function getExpectedImageContentType(key: string) {
  if (key.endsWith(".png")) {
    return "image/png";
  }

  if (key.endsWith(".webp")) {
    return "image/webp";
  }

  return "image/jpeg";
}

export function isValidStoredImage(
  key: string,
  metadata: { contentType: string | null; contentLength: number | null },
) {
  const hasAllowedContentType =
    metadata.contentType !== null &&
    allowedImageContentTypes.includes(
      metadata.contentType as (typeof allowedImageContentTypes)[number],
    );

  return (
    hasAllowedContentType &&
    metadata.contentType === getExpectedImageContentType(key) &&
    metadata.contentLength !== null &&
    metadata.contentLength <= MAX_UPLOAD_BYTES
  );
}
