import type {
  AnalysisResult,
  LookCategory,
  StyleRecommendation,
} from "@glamora/shared";

const API_URL = process.env.EXPO_PUBLIC_API_URL ?? "http://localhost:3000";

async function post<T>(path: string, body: unknown): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error ?? "Request failed");
  }
  return data as T;
}

export async function analyzePhoto(images: string[], category: LookCategory) {
  return post<{ analysis: AnalysisResult }>("/api/analyze", { images, category });
}

export async function getRecommendations(
  category: LookCategory,
  analysis?: AnalysisResult | null,
  preferences?: string
) {
  return post<{ recommendations: StyleRecommendation[] }>("/api/recommend", {
    category,
    analysis,
    preferences,
  });
}

export async function generatePreview(
  lookTitle: string,
  category: LookCategory,
  description: string,
  images: string[],
  imageIndex = 0
) {
  return post<{ imageUrl: string }>("/api/generate-preview", {
    lookTitle,
    category,
    description,
    images,
    imageIndex,
  });
}

export async function bookAppointment(payload: {
  professionalId: string;
  service: string;
  date: string;
  time: string;
  notes?: string;
}) {
  return post<{ success: boolean; message: string; bookingId: string }>("/api/book", payload);
}

export function getApiUrl() {
  return API_URL;
}
