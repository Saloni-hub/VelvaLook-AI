import type { LookCategory } from "./types";

const FALLBACKS: Record<string, string> = {
  hairstyle: "https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?w=400&h=500&fit=crop",
  makeup: "https://images.unsplash.com/photo-1487412947147-5cebf100ffc2?w=400&h=500&fit=crop",
  bridal: "https://images.unsplash.com/photo-1519741497674-611481863552?w=400&h=500&fit=crop",
  "hair-color": "https://images.unsplash.com/photo-1560066984-138dadb4c035?w=400&h=500&fit=crop",
  nails: "https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=400&h=500&fit=crop",
  stylist: "https://images.unsplash.com/photo-1580618672591-eb180b1a973f?w=200&h=200&fit=crop",
  product: "https://images.unsplash.com/photo-1556228720-195a672e8a03?w=200&h=200&fit=crop",
  default: "https://images.unsplash.com/photo-1560066984-138dadb4c035?w=400&h=500&fit=crop",
};

const EMOJIS: Record<LookCategory, string> = {
  hairstyle: "💇‍♀️",
  makeup: "💄",
  bridal: "👰",
  "hair-color": "🎨",
  nails: "💅",
};

export function getImageFallback(category?: LookCategory | "stylist" | "product"): string {
  if (!category) return FALLBACKS.default;
  return FALLBACKS[category] ?? FALLBACKS.default;
}

export function getCategoryEmoji(category?: LookCategory): string {
  return category ? EMOJIS[category] : "✨";
}
