import { StorageImage } from "@/components/ui/storage-image";
import { getInitials } from "@/lib/utils/get-initials";

const avatarTones = [
  "bg-art-clay",
  "bg-art-olive",
  "bg-art-terracotta",
  "bg-art-umber",
  "bg-art-ochre",
  "bg-art-sage",
  "bg-art-moss",
] as const;

function getAvatarTone(seed: string) {
  let hash = 0;

  for (let index = 0; index < seed.length; index += 1) {
    hash = (hash * 31 + seed.charCodeAt(index)) >>> 0;
  }

  return avatarTones[hash % avatarTones.length] ?? "bg-art-clay";
}

export function ChatAvatar({
  name,
  imageUrl,
  className = "size-12",
}: {
  name: string;
  imageUrl: string | null;
  className?: string;
}) {
  return (
    <span
      className={`relative flex shrink-0 items-center justify-center overflow-hidden rounded-md font-serif text-xl font-medium text-ink-inverse ${getAvatarTone(name)} ${className}`}
      aria-hidden="true"
    >
      {imageUrl ? (
        <StorageImage src={imageUrl} alt="" className="object-cover" sizes="96px" />
      ) : (
        getInitials(name)
      )}
    </span>
  );
}
