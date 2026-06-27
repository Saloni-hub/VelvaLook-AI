import OpenAI, { toFile } from "openai";
import type { LookCategory } from "@/lib/types";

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
      "Change ONLY the hairstyle and cut. Keep the same face, hair color, nails, skin tone, expression, makeup, clothing, and background.",
    makeup:
      "Apply ONLY the makeup described. Keep the same face, facial features, skin tone, expression, hairstyle, hair color, nails, clothing, and background.",
    bridal:
      "Apply the bridal hairstyle and makeup look. Keep the same person's exact face, identity, skin tone, hair color, nails, and expression.",
    "hair-color":
      "Change ONLY the hair color as described — keep the exact same hairstyle, length, and texture. Preserve the same face, facial features, skin tone, expression, nails, hands, makeup, clothing, and background. Apply the new color to THIS person's actual hair visible in the photo.",
    nails:
      "Apply ONLY the nail extension/style on THIS person's hands. Change ONLY the nails — keep the same skin tone, hand shape, and background. If the photo shows only hands with no face, edit the nails only and do not add or invent a face.",
  };

  const preserveIdentity =
    category === "nails"
      ? `CRITICAL: Preserve the person's hands and skin tone. Only modify the nails. Do not require or invent a face if the photo shows hands only.`
      : `CRITICAL: This must be the SAME person — preserve their face, eyes, nose, lips, jawline, and skin tone exactly. Do not generate a different face or a new person.`;

  return [
    `Virtual beauty try-on edit for this exact person in the photo.`,
    `Apply the "${lookTitle}" ${category} look: ${description}`,
    categoryInstructions[category],
    preserveIdentity,
    `If the photo shows face, hair, and nails together, only modify the specific area for this ${category} category while leaving everything else untouched.`,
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
