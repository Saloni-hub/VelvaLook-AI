import type { AnalysisResult, RetailProduct } from "@/lib/types";

export function recommendProducts(
  products: RetailProduct[],
  analysis?: AnalysisResult | null
): RetailProduct[] {
  if (!analysis) return products.slice(0, 3);

  const skin = analysis.skinTone.toLowerCase();
  const hair = analysis.hairType.toLowerCase();

  const scored = products.map((p) => {
    let score = 0;
    for (const tone of p.forSkinTones) {
      if (tone === "all" || skin.includes(tone.toLowerCase())) score += 2;
    }
    for (const type of p.forHairTypes) {
      if (hair.includes(type.toLowerCase())) score += 2;
    }
    return { product: p, score };
  });

  return scored
    .sort((a, b) => b.score - a.score)
    .map((s) => s.product)
    .slice(0, 4);
}
