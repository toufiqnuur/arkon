import Image from "next/image";

interface StorageImageProps {
  src: string;
  alt: string;
  className?: string;
  sizes?: string;
  loading?: "eager" | "lazy";
}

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
