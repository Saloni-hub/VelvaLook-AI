export const MAX_USER_PHOTOS = 6;

export function normalizeUserImages(
  image?: string | null,
  images?: string[] | null
): string[] {
  if (images && images.length > 0) {
    return images.slice(0, MAX_USER_PHOTOS);
  }
  if (image) return [image];
  return [];
}

export function getPreviewImage(images: string[], activeIndex = 0): string | undefined {
  if (images.length === 0) return undefined;
  const idx = Math.min(Math.max(activeIndex, 0), images.length - 1);
  return images[idx];
}
