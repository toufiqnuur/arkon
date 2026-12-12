export interface ImageCropImageSize {
  width: number;
  height: number;
}

export interface ImageCropTransform {
  zoom: number;
  offsetX: number;
  offsetY: number;
}

export function getImageCoverScale(image: ImageCropImageSize, canvasSize: number, zoom = 1) {
  const baseScale = Math.max(canvasSize / image.width, canvasSize / image.height);
  return baseScale * zoom;
}

export function clampImageOffset(offset: number, renderedSize: number, canvasSize: number) {
  const maxOffset = Math.max(0, (renderedSize - canvasSize) / 2);
  return Math.min(maxOffset, Math.max(-maxOffset, offset));
}

export function constrainImageTransform(
  transform: ImageCropTransform,
  image: ImageCropImageSize,
  canvasSize: number,
): ImageCropTransform {
  const scale = getImageCoverScale(image, canvasSize, transform.zoom);
  const renderedWidth = image.width * scale;
  const renderedHeight = image.height * scale;

  return {
    zoom: transform.zoom,
    offsetX: clampImageOffset(transform.offsetX, renderedWidth, canvasSize),
    offsetY: clampImageOffset(transform.offsetY, renderedHeight, canvasSize),
  };
}
