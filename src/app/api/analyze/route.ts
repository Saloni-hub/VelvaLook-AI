import { NextRequest, NextResponse } from "next/server";
import { getOpenAIClient } from "@/lib/openai";
import type { AnalysisResult } from "@/lib/types";

export async function POST(request: NextRequest) {
  try {
    const { image, category } = await request.json();

    if (!image) {
      return NextResponse.json({ error: "Image is required" }, { status: 400 });
    }

    const openai = getOpenAIClient();

    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: `You are an expert beauty consultant for VelvaLook AI. Analyze the user's photo and provide detailed beauty analysis focused on ${category || "general beauty"}. Respond ONLY with valid JSON in this exact format:
{
  "faceShape": "oval/round/square/heart/diamond/oblong",
  "skinTone": "description of skin tone and undertone",
  "hairType": "description of current hair type, texture, and color",
  "features": ["notable feature 1", "notable feature 2", "notable feature 3"],
  "summary": "2-3 sentence personalized summary of their beauty profile"
}`,
        },
        {
          role: "user",
          content: [
            {
              type: "text",
              text: `Analyze this photo for ${category || "beauty"} recommendations. Be encouraging and specific.`,
            },
            {
              type: "image_url",
              image_url: { url: image },
            },
          ],
        },
      ],
      max_tokens: 500,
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
