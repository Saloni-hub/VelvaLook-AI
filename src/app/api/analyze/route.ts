import { NextRequest, NextResponse } from "next/server";
import { getOpenAIClient } from "@/lib/openai";
import { normalizeUserImages } from "@/lib/user-images";
import type { AnalysisResult } from "@/lib/types";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { category, image, images: imagesBody } = body;
    const images = normalizeUserImages(image, imagesBody);

    if (images.length === 0) {
      return NextResponse.json({ error: "At least one photo is required" }, { status: 400 });
    }

    const openai = getOpenAIClient();

    const focusHints: Record<string, string> = {
      "hair-color": "Focus on current hair color, tone, and condition. Note if roots or highlights are visible.",
      nails:
        "Focus ONLY on nail shape, length, polish, and hand condition. Face and hair are NOT required — use 'not visible in photo' for face/hair fields if only hands are shown.",
      hairstyle: "Focus on hair type, texture, length, and current style.",
      makeup: "Focus on skin tone, undertone, and facial features.",
      bridal: "Focus on overall features for bridal styling recommendations.",
    };

    const schemaHints: Record<string, string> = {
      nails: `For nails-only photos, set faceShape, hairType, and hairColor to "not visible in photo". Set handsVisible to true when nails are shown.`,
      "hair-color": `If hair is not visible, set hairType and hairColor to "not visible in photo".`,
    };

    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: `You are an expert beauty consultant for VelvaLook AI. Analyze the user's photo. ${focusHints[category] || "Provide general beauty analysis."} ${schemaHints[category] || ""} Respond ONLY with valid JSON:
{
  "faceShape": "oval/round/square/heart/diamond/oblong",
  "skinTone": "description of skin tone and undertone",
  "hairType": "description of current hair type, texture, and length",
  "hairColor": "current hair color description (e.g. dark brown, black, blonde highlights)",
  "nailState": "description of nails if visible, or 'not visible in photo'",
  "handsVisible": true or false,
  "features": ["notable feature 1", "notable feature 2", "notable feature 3"],
  "summary": "2-3 sentence personalized summary including what's visible (face, hair, nails)"
}`,
        },
        {
          role: "user",
          content: [
            {
              type: "text",
              text: `Analyze ${images.length} photo(s) together for ${category || "beauty"} recommendations. Combine what you see across all images (face in one, hands in another, etc.). For nail try-ons, hands/nails are sufficient — do not require a visible face.`,
            },
            ...images.map((url) => ({
              type: "image_url" as const,
              image_url: { url },
            })),
          ],
        },
      ],
      max_tokens: 600,
      response_format: { type: "json_object" },
    });

    const content = response.choices[0]?.message?.content;
    if (!content) {
      return NextResponse.json({ error: "No analysis generated" }, { status: 500 });
    }

    const analysis: AnalysisResult = JSON.parse(content);
    return NextResponse.json({ analysis });
  } catch (error) {
    console.error("Analysis error:", error);
    const message = error instanceof Error ? error.message : "Analysis failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
