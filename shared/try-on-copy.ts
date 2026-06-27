import type { LookCategory } from "./types";

export function getTryOnLabel(category: LookCategory): string {
  if (category === "nails") return "Try on My Hands";
  if (category === "hair-color") return "Try on My Hair";
  return "Try on My Face";
}

export function getTryOnShortLabel(category: LookCategory): string {
  if (category === "nails") return "Try on hands";
  if (category === "hair-color") return "Try on hair";
  return "Try on face";
}

export function getUploadHint(category?: LookCategory): string {
  if (category === "nails") {
    return "Add hand/nail photos — you can also include face photos for full looks";
  }
  if (category === "hair-color") {
    return "Add face & hair photos — multiple angles help";
  }
  if (category === "makeup" || category === "bridal") {
    return "Add face photos from different angles for the best try-on";
  }
  return "Add face, hair & hand photos — upload as many as you need";
}

export function getPortfolioHint(category: LookCategory | "all"): string {
  if (category === "nails") return "Try nail looks from this parlor on your hands";
  if (category === "hair-color") return "Try hair colors from this parlor on your photo";
  if (category === "all") return "Try real looks from this parlor's portfolio on your photo";
  return "Try real looks from this parlor's portfolio on your face";
}

export function getPreviewUploadError(category: LookCategory): string {
  if (category === "nails") {
    return "Please upload a photo of your hands first to preview nail looks.";
  }
  if (category === "hair-color") {
    return "Please upload a photo showing your hair first to preview colors.";
  }
  return "Please upload at least one photo first to preview looks.";
}
