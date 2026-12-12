import Image from "next/image";

interface StorageImageProps {
  src: string;
  alt: string;
  className?: string;
  sizes?: string;
  loading?: "eager" | "lazy";
}

/**
 * Gambar media storage (R2/RustFS) dan preview lokal.
 * `unoptimized` dipakai karena URL storage bisa berasal dari domain berbeda
 * pada setiap environment dan tidak melalui Next.js image optimizer.
 */
export function StorageImage({ src, alt, className, sizes = "100vw", loading }: StorageImageProps) {
  return (
    <Image
      src={src}
      alt={alt}
      fill
      unoptimized
      sizes={sizes}
      loading={loading}
      className={className}
    />
  );
}
