"use client";

import { useEffect, useRef, useState } from "react";
import { MAX_UPLOAD_BYTES } from "@/lib/storage/schema";
import {
  constrainImageTransform,
  getImageCoverScale,
  type ImageCropImageSize,
} from "@/lib/utils/image-crop";

const CROP_SIZE = 512;

interface ImageCropperProps {
  file: File;
  onCancel: () => void;
  onCrop: (blob: Blob) => void;
  title?: string;
  description?: string;
  zoomId?: string;
  canvasLabel?: string;
}

function createCircularImageBlob(sourceCanvas: HTMLCanvasElement) {
  return new Promise<Blob>((resolve, reject) => {
    const outputCanvas = document.createElement("canvas");
    outputCanvas.width = CROP_SIZE;
    outputCanvas.height = CROP_SIZE;

    const context = outputCanvas.getContext("2d");

    if (!context) {
      reject(new Error("Canvas tidak tersedia."));
      return;
    }

    context.drawImage(sourceCanvas, 0, 0, CROP_SIZE, CROP_SIZE);
    context.globalCompositeOperation = "destination-in";
    context.beginPath();
    context.arc(CROP_SIZE / 2, CROP_SIZE / 2, CROP_SIZE / 2, 0, Math.PI * 2);
    context.fillStyle = "#ffffff";
    context.fill();

    outputCanvas.toBlob((blob) => {
      if (!blob) {
        reject(new Error("Gagal membuat hasil crop."));
        return;
      }

      if (blob.size > MAX_UPLOAD_BYTES) {
        reject(new Error("Hasil crop masih melebihi 2 MB."));
        return;
      }

      resolve(blob);
    }, "image/png");
  });
}

export function ImageCropper({
  file,
  onCancel,
  onCrop,
  title = "Crop avatar",
  description = "Geser foto dan gunakan slider zoom untuk mengatur area avatar.",
  zoomId = "image-crop-zoom",
  canvasLabel = "Area crop gambar",
}: ImageCropperProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imageRef = useRef<HTMLImageElement | null>(null);
  const dragRef = useRef<{ pointerId: number; clientX: number; clientY: number } | null>(null);
  const [imageSize, setImageSize] = useState<ImageCropImageSize | null>(null);
  const [zoom, setZoom] = useState(1);
  const [offsetX, setOffsetX] = useState(0);
  const [offsetY, setOffsetY] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [isCropping, setIsCropping] = useState(false);

  useEffect(() => {
    const objectUrl = URL.createObjectURL(file);
    const image = new Image();

    image.onload = () => {
      imageRef.current = image;
      setImageSize({ width: image.naturalWidth, height: image.naturalHeight });
    };

    image.onerror = () => {
      setError("Gambar tidak dapat dibaca.");
    };

    image.src = objectUrl;

    return () => {
      URL.revokeObjectURL(objectUrl);
    };
  }, [file]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const image = imageRef.current;

    if (!canvas || !image || !imageSize) {
      return;
    }

    const context = canvas.getContext("2d");

    if (!context) {
      setError("Canvas tidak tersedia.");
      return;
    }

    const scale = getImageCoverScale(imageSize, CROP_SIZE, zoom);
    const renderedWidth = imageSize.width * scale;
    const renderedHeight = imageSize.height * scale;
    const drawX = (CROP_SIZE - renderedWidth) / 2 + offsetX;
    const drawY = (CROP_SIZE - renderedHeight) / 2 + offsetY;

    context.clearRect(0, 0, CROP_SIZE, CROP_SIZE);
    context.fillStyle = "#e7e5e4";
    context.fillRect(0, 0, CROP_SIZE, CROP_SIZE);
    context.drawImage(image, drawX, drawY, renderedWidth, renderedHeight);
  }, [imageSize, offsetX, offsetY, zoom]);

  function updateZoom(nextZoom: number) {
    if (!imageSize) {
      return;
    }

    const constrained = constrainImageTransform(
      { zoom: nextZoom, offsetX, offsetY },
      imageSize,
      CROP_SIZE,
    );

    setZoom(constrained.zoom);
    setOffsetX(constrained.offsetX);
    setOffsetY(constrained.offsetY);
  }

  function handlePointerDown(event: React.PointerEvent<HTMLCanvasElement>) {
    event.currentTarget.setPointerCapture(event.pointerId);
    dragRef.current = {
      pointerId: event.pointerId,
      clientX: event.clientX,
      clientY: event.clientY,
    };
  }

  function handlePointerMove(event: React.PointerEvent<HTMLCanvasElement>) {
    const drag = dragRef.current;

    if (!drag || drag.pointerId !== event.pointerId || !imageSize) {
      return;
    }

    const canvas = canvasRef.current;

    if (!canvas) {
      return;
    }

    const bounds = canvas.getBoundingClientRect();
    const deltaX = ((event.clientX - drag.clientX) * CROP_SIZE) / bounds.width;
    const deltaY = ((event.clientY - drag.clientY) * CROP_SIZE) / bounds.height;
    const next = constrainImageTransform(
      { zoom, offsetX: offsetX + deltaX, offsetY: offsetY + deltaY },
      imageSize,
      CROP_SIZE,
    );

    dragRef.current = {
      pointerId: event.pointerId,
      clientX: event.clientX,
      clientY: event.clientY,
    };
    setOffsetX(next.offsetX);
    setOffsetY(next.offsetY);
  }

  function handlePointerEnd(event: React.PointerEvent<HTMLCanvasElement>) {
    if (dragRef.current?.pointerId === event.pointerId) {
      dragRef.current = null;
    }
  }

  async function handleCrop() {
    const canvas = canvasRef.current;

    if (!canvas) {
      return;
    }

    setIsCropping(true);
    setError(null);

    try {
      const blob = await createCircularImageBlob(canvas);
      onCrop(blob);
    } catch (cropError) {
      setError(cropError instanceof Error ? cropError.message : "Gagal membuat hasil crop.");
      setIsCropping(false);
    }
  }

  return (
    <div className="rounded-xl border border-line bg-field p-5">
      <div>
        <h2 className="font-semibold text-ink">{title}</h2>
        <p className="mt-1 text-sm text-ink-subtle">{description}</p>
      </div>

      <div className="mt-5 flex justify-center">
        <div className="relative aspect-square w-full max-w-80 overflow-hidden rounded-xl bg-track">
          <canvas
            ref={canvasRef}
            width={CROP_SIZE}
            height={CROP_SIZE}
            aria-label={canvasLabel}
            className="size-full cursor-grab touch-none active:cursor-grabbing"
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerEnd}
            onPointerCancel={handlePointerEnd}
          />
          <div
            className="pointer-events-none absolute inset-0 rounded-full border-2 border-field/90 shadow-[0_0_0_9999px_rgba(0,0,0,0.28)]"
            aria-hidden="true"
          />
          {!imageSize ? (
            <div className="absolute inset-0 flex items-center justify-center text-sm text-ink-muted">
              Memuat gambar…
            </div>
          ) : null}
        </div>
      </div>

      <label className="mt-5 block text-sm font-medium text-ink-muted" htmlFor={zoomId}>
        Zoom
      </label>
      <input
        id={zoomId}
        type="range"
        min="1"
        max="3"
        step="0.05"
        value={zoom}
        disabled={!imageSize}
        onChange={(event) => updateZoom(Number(event.target.value))}
        className="accent-stone-900 mt-2 w-full"
      />

      {error ? (
        <p
          role="alert"
          className="mt-4 rounded-lg border border-line-strong bg-track px-3 py-2 text-sm text-accent"
        >
          {error}
        </p>
      ) : null}

      <div className="mt-5 flex justify-end gap-3">
        <button
          type="button"
          onClick={onCancel}
          disabled={isCropping}
          className="rounded-lg border border-line-strong px-4 py-2 text-sm font-medium text-ink-muted hover:bg-surface disabled:opacity-50"
        >
          Batal
        </button>
        <button
          type="button"
          onClick={() => void handleCrop()}
          disabled={!imageSize || isCropping}
          className="rounded-lg bg-inverse px-4 py-2 text-sm font-medium text-ink-inverse hover:bg-inverse disabled:opacity-50"
        >
          {isCropping ? "Memproses..." : "Gunakan foto"}
        </button>
      </div>
    </div>
  );
}
