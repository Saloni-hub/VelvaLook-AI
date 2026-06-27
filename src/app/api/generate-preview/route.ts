import { NextRequest, NextResponse } from "next/server";
import { generateLookPreviewOnFace } from "@/lib/image-generation";
import { getPreviewUploadError } from "@/lib/try-on-copy";
import { getPreviewImage, normalizeUserImages } from "@/lib/user-images";
import type { LookCategory } from "@/lib/types";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { lookTitle, category, description, image, images: imagesBody, imageIndex } = body;
    const lookCategory = (category as LookCategory) || "makeup";
    const images = normalizeUserImages(image, imagesBody);
    const previewImage = image ?? getPreviewImage(images, imageIndex ?? 0);

    if (!lookTitle) {
      return NextResponse.json({ error: "Look title is required" }, { status: 400 });
    }

    if (!previewImage) {
      return NextResponse.json({ error: getPreviewUploadError(lookCategory) }, { status: 400 });
    }

    const imageUrl = await generateLookPreviewOnFace(
      previewImage,
      lookCategory,
      lookTitle,
      description || ""
    );

    return NextResponse.json({ imageUrl, lookTitle });
  } catch (error) {
    console.error("Preview generation error:", error);
    const message = error instanceof Error ? error.message : "Preview generation failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
