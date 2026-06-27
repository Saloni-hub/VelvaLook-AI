import { NextRequest, NextResponse } from "next/server";
import { getOpenAIClient } from "@/lib/openai";
import { getLooksByParlor, PARLOR_LOOKS } from "@/lib/salons";
import type { AnalysisResult, LookCategory } from "@/lib/types";

const CATEGORY_GUIDANCE: Partial<Record<LookCategory, string>> = {
  nails:
    "This is a NAIL service request. Base recommendations on nail shape, length, condition, and style preferences from the analysis. Face and hair are NOT required — ignore face/hair fields if marked 'not visible in photo'.",
  "hair-color":
    "This is a HAIR COLOR request. Focus on current hair color, tone, and condition. Face is helpful but not required if hair is clearly visible.",
};

export async function POST(request: NextRequest) {
  try {
    const { parlorId, category, analysis, preferences, culturalStyle } = await request.json();

    const looks = parlorId
      ? getLooksByParlor(parlorId)
      : PARLOR_LOOKS;

    const filtered = looks.filter((l) => {
      if (category && l.category !== category) return false;
      if (culturalStyle && culturalStyle !== "all" && l.culturalStyle !== culturalStyle) return false;
      return true;
    });

    if (filtered.length === 0) {
      const label = category === "nails" ? "nail" : category || "matching";
      return NextResponse.json(
        { error: `This parlor has no ${label} looks in its portfolio. Try another category or browse a different parlor.` },
        { status: 404 }
      );
    }

    const openai = getOpenAIClient();
    const lookCatalog = filtered
      .map((l) => `- ID:${l.id} "${l.name}" by ${l.stylistName}: ${l.description} (₹${l.price}, ${l.duration})`)
      .join("\n");

    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: `You are VelvaLook AI recommending looks from a SPECIFIC parlor's portfolio only. Pick 3 looks from the catalog below. Respond ONLY with valid JSON:
{
  "recommendations": [
    {
      "title": "Look name from catalog",
      "description": "Description",
      "whyItWorks": "Why it suits them",
      "maintenanceTips": "Care tips",
      "salonServices": ["service"],
      "parlorLookId": "look id from catalog",
      "stylistId": "stylist id if known"
    }
  ]
}`,
        },
        {
          role: "user",
          content: `Parlor look catalog:\n${lookCatalog}\n\nCategory: ${category || "any"}
${CATEGORY_GUIDANCE[category as LookCategory] || ""}
${analysis ? `Analysis: ${JSON.stringify(analysis)}` : ""}
${preferences ? `Preferences: ${preferences}` : ""}
${culturalStyle ? `Cultural style: ${culturalStyle}` : ""}

Recommend 3 looks ONLY from this parlor's catalog.`,
        },
      ],
      max_tokens: 1200,
      response_format: { type: "json_object" },
    });

    const content = response.choices[0]?.message?.content;
    if (!content) return NextResponse.json({ error: "No recommendations" }, { status: 500 });

    const parsed = JSON.parse(content);
    const enriched = parsed.recommendations.map(
      (rec: { parlorLookId?: string; title: string }) => {
        const look = filtered.find((l) => l.id === rec.parlorLookId || l.name === rec.title);
        return {
          ...rec,
          category: look?.category,
          parlorLookId: look?.id ?? rec.parlorLookId,
          stylistId: look?.stylistId,
          imageUrl: look?.imageUrl,
          price: look?.price,
          duration: look?.duration,
          stylistName: look?.stylistName,
        };
      }
    );

    return NextResponse.json({ recommendations: enriched, parlorLooks: filtered });
  } catch (error) {
    console.error("Parlor recommend error:", error);
    const message = error instanceof Error ? error.message : "Recommendation failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
