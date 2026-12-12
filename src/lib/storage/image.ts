import { allowedImageContentTypes, MAX_UPLOAD_BYTES } from "@/lib/storage/schema";

const MAX_IMAGE_DIMENSION = 1920;

export function validateImageFile(file: File) {
  if (!allowedImageContentTypes.includes(file.type as (typeof allowedImageContentTypes)[number])) {
    throw new Error("Format gambar harus JPEG, PNG, atau WebP.");
  }

  if (file.size > MAX_UPLOAD_BYTES) {
    throw new Error("Ukuran file maksimal 2 MB.");
  }
}

function loadImage(file: File) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const image = new Image();

    image.onload = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(image);
    };

    image.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error("Gambar tidak dapat dibaca."));
    };

    image.src = objectUrl;
  });
}

function canvasToBlob(canvas: HTMLCanvasElement, quality: number) {
  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error("Gagal memproses gambar."));
          return;
        }

        resolve(blob);
      },
      "image/webp",
      quality,
    );
  });
}

export async function prepareImage(file: File) {
  validateImageFile(file);

  const image = await loadImage(file);
  const scale = Math.min(
    1,
    MAX_IMAGE_DIMENSION / Math.max(image.naturalWidth, image.naturalHeight),
  );
  const width = Math.max(1, Math.round(image.naturalWidth * scale));
  const height = Math.max(1, Math.round(image.naturalHeight * scale));
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;

  const context = canvas.getContext("2d");

  if (!context) {
    throw new Error("Canvas tidak tersedia.");
  }

  context.drawImage(image, 0, 0, width, height);

  for (const quality of [0.9, 0.82, 0.74, 0.66]) {
    const blob = await canvasToBlob(canvas, quality);

    if (blob.size <= MAX_UPLOAD_BYTES) {
      return blob;
    }
  }

  throw new Error("Ukuran gambar setelah diproses masih melebihi 2 MB.");
}
