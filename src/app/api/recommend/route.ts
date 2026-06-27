import { NextRequest, NextResponse } from "next/server";
import { getOpenAIClient } from "@/lib/openai";
import type { LookCategory, StyleRecommendation } from "@/lib/types";

export async function POST(request: NextRequest) {
  try {
    const { category, analysis, preferences } = await request.json();

    if (!category) {
      return NextResponse.json({ error: "Category is required" }, { status: 400 });
    }

    const openai = getOpenAIClient();

    const categoryPrompts: Record<LookCategory, string> = {
      hairstyle: "hairstyles that would complement their features",
      makeup: "makeup looks that would enhance their natural beauty",
      bridal: "bridal looks that would suit their features and style",
      "hair-color": "hair color transformations (balayage, highlights, global color) suited to their skin tone and current hair",
      nails: "nail extension styles and nail art suited to their hands and personal style",
    };

    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: `You are VelvaLook AI's expert beauty stylist. Recommend 3 personalized ${categoryPrompts[category as LookCategory] || "beauty looks"}. Respond ONLY with valid JSON:
{
  "recommendations": [
    {
      "title": "Look name",
      "description": "Detailed description of the look",
      "whyItWorks": "Why this suits them specifically",
      "maintenanceTips": "How to maintain this look",
      "salonServices": ["service 1", "service 2"]
    }
  ]
}`,
        },
        {
          role: "user",
          content: `Category: ${category}
${analysis ? `User analysis: ${JSON.stringify(analysis)}` : ""}
${preferences ? `User preferences: ${preferences}` : "No specific preferences given — suggest versatile options."}

Provide 3 tailored recommendations.`,
        },
      ],
      max_tokens: 1200,
      response_format: { type: "json_object" },
    });

    const content = response.choices[0]?.message?.content;
    if (!content) {
      return NextResponse.json({ error: "No recommendations generated" }, { status: 500 });
    }

    const parsed = JSON.parse(content);
    const recommendations: StyleRecommendation[] = parsed.recommendations;
    return NextResponse.json({ recommendations });
  } catch (error) {
    console.error("Recommendation error:", error);
    const message = error instanceof Error ? error.message : "Recommendation failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
