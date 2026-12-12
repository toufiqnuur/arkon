const ART_TONE_CLASSES = [
  "bg-art-clay",
  "bg-art-olive",
  "bg-art-terracotta",
  "bg-art-umber",
  "bg-art-ochre",
  "bg-art-sage",
  "bg-art-moss",
] as const;

const FALLBACK_ART_TONE = "bg-art-clay";

export function getArtToneClassByIndex(index: number): string {
  if (index < 0) {
    return FALLBACK_ART_TONE;
  }

  return ART_TONE_CLASSES[index % ART_TONE_CLASSES.length] ?? FALLBACK_ART_TONE;
}

export function getArtToneClass(seed: string): string {
  let hash = 0;

  for (let index = 0; index < seed.length; index += 1) {
    hash = (hash * 31 + seed.charCodeAt(index)) >>> 0;
  }

  return getArtToneClassByIndex(hash % ART_TONE_CLASSES.length);
}
