import type { LookOption } from "./types";

export const LOOK_CATALOG: LookOption[] = [
  {
    id: "hs-1",
    name: "Soft Waves",
    category: "hairstyle",
    description: "Romantic loose waves with face-framing layers",
    tags: ["romantic", "medium-length", "everyday"],
    imageUrl: "https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?w=400&h=500&fit=crop",
  },
  {
    id: "hs-2",
    name: "Sleek Bob",
    category: "hairstyle",
    description: "Sharp chin-length bob with a glossy finish",
    tags: ["modern", "short", "professional"],
    imageUrl: "https://images.unsplash.com/photo-1594744803329-e58b31de8bf5?w=400&h=500&fit=crop",
  },
  {
    id: "hs-3",
    name: "Curtain Bangs",
    category: "hairstyle",
    description: "70s-inspired curtain bangs with long layers",
    tags: ["trendy", "long", "youthful"],
    imageUrl: "https://images.unsplash.com/photo-1492106087820-71f1a00d0741?w=400&h=500&fit=crop",
  },
  {
    id: "mk-1",
    name: "Natural Glow",
    category: "makeup",
    description: "Dewy skin, soft blush, and nude lips",
    tags: ["natural", "everyday", "minimal"],
    imageUrl: "https://images.unsplash.com/photo-1487412947147-5cebf100ffc2?w=400&h=500&fit=crop",
  },
  {
    id: "mk-2",
    name: "Bold Glam",
    category: "makeup",
    description: "Smoky eyes, contoured cheeks, and red lips",
    tags: ["evening", "dramatic", "party"],
    imageUrl: "https://images.unsplash.com/photo-1512496015851-a90fb38ba796?w=400&h=500&fit=crop",
  },
  {
    id: "mk-3",
    name: "Soft Romantic",
    category: "makeup",
    description: "Rosy cheeks, flutter lashes, and pink lips",
    tags: ["romantic", "date-night", "feminine"],
    imageUrl: "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=400&h=500&fit=crop",
  },
  {
    id: "br-1",
    name: "Classic Bridal",
    category: "bridal",
    description: "Timeless updo with soft makeup and pearl accents",
    tags: ["traditional", "elegant", "updo"],
    imageUrl: "https://images.unsplash.com/photo-1519741497674-611481863552?w=400&h=500&fit=crop",
  },
  {
    id: "br-2",
    name: "Boho Bride",
    category: "bridal",
    description: "Loose braids with wildflowers and golden highlights",
    tags: ["bohemian", "outdoor", "natural"],
    imageUrl: "https://images.unsplash.com/photo-1465495976277-4387d47b8925?w=400&h=500&fit=crop",
  },
  {
    id: "br-3",
    name: "Modern Minimal",
    category: "bridal",
    description: "Sleek low bun with dewy skin and nude palette",
    tags: ["modern", "minimal", "chic"],
    imageUrl: "https://images.unsplash.com/photo-1511285560929-80b456fea0bc?w=400&h=500&fit=crop",
  },
];

export const CATEGORY_LABELS: Record<string, string> = {
  hairstyle: "Hairstyles",
  makeup: "Makeup",
  bridal: "Bridal Looks",
};
