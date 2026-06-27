import { NextRequest, NextResponse } from "next/server";
import { generateLookPreviewOnFace } from "@/lib/image-generation";
import type { LookCategory } from "@/lib/types";

export async function POST(request: NextRequest) {
  try {
    const { lookTitle, category, description, image } = await request.json();

    if (!lookTitle) {
      return NextResponse.json({ error: "Look title is required" }, { status: 400 });
    }

    if (!image) {
      return NextResponse.json(
        { error: "Please upload your photo first to preview looks on your face." },
        { status: 400 }
      );
    }

    const imageUrl = await generateLookPreviewOnFace(
      image,
      (category as LookCategory) || "makeup",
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
