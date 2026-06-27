import OpenAI, { toFile } from "openai";
import type { LookCategory } from "./types";

const EDIT_MODELS = ["gpt-image-1.5", "gpt-image-1", "gpt-image-2"] as const;

function parseDataUrl(dataUrl: string) {
  const match = dataUrl.match(/^data:(image\/[\w+.-]+);base64,(.+)$/);
  if (!match) {
    throw new Error("Invalid image format. Please upload a JPG or PNG photo.");
  }

  const mime = match[1];
  const ext = mime.includes("jpeg") || mime.includes("jpg") ? "jpg" : mime.includes("webp") ? "webp" : "png";
  return { buffer: Buffer.from(match[2], "base64"), mime, ext };
}

function buildFaceEditPrompt(category: LookCategory, lookTitle: string, description: string) {
  const categoryInstructions: Record<LookCategory, string> = {
    hairstyle:
      "Change ONLY the hairstyle. Keep the same face, facial structure, skin tone, expression, makeup, clothing, and background.",
    makeup:
      "Apply ONLY the makeup described. Keep the same face, facial features, skin tone, expression, hairstyle, clothing, and background.",
    bridal:
      "Apply the bridal hairstyle and makeup look. Keep the same person's exact face, identity, skin tone, and expression.",
  };

  return [
    `Virtual beauty try-on edit for this exact person in the photo.`,
    `Apply the "${lookTitle}" ${category} look: ${description}`,
    categoryInstructions[category],
    `CRITICAL: This must be the SAME person — preserve their face, eyes, nose, lips, jawline, and skin tone exactly. Do not generate a different face or a new person.`,
    `Photorealistic salon-quality result.`,
  ].join(" ");
}

function toImageDataUrl(b64?: string | null, url?: string | null) {
  if (b64) return `data:image/png;base64,${b64}`;
  if (url) return url;
  throw new Error("No image data returned");
}

export async function generateLookPreviewOnFace(
  userImageDataUrl: string,
  category: LookCategory,
  lookTitle: string,
  description: string
): Promise<string> {
  const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  const { buffer, mime, ext } = parseDataUrl(userImageDataUrl);
  const imageFile = await toFile(buffer, `customer-photo.${ext}`, { type: mime });
  const prompt = buildFaceEditPrompt(category, lookTitle, description);

  let lastError: Error | null = null;

  for (const model of EDIT_MODELS) {
    try {
      const response = await openai.images.edit({
        model,
        image: imageFile,
        prompt,
        input_fidelity: model === "gpt-image-1" || model === "gpt-image-1.5" ? "high" : undefined,
        size: "1024x1024",
        quality: "high",
      });

      return toImageDataUrl(response.data?.[0]?.b64_json, response.data?.[0]?.url);
    } catch (error) {
      lastError = error instanceof Error ? error : new Error("Image edit failed");
    }
  }

  throw lastError ?? new Error("Could not apply look to your photo");
}
