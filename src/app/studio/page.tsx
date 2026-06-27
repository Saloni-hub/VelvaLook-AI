"use client";

import { Suspense, useCallback, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import PhotoUpload from "@/components/PhotoUpload";
import LookResults from "@/components/LookResults";
import { LOOK_CATALOG, CATEGORY_LABELS } from "@/lib/looks";
import type { AnalysisResult, LookCategory, StyleRecommendation } from "@/lib/types";

const CATEGORIES: LookCategory[] = ["hairstyle", "makeup", "bridal"];

function StudioContent() {
  const searchParams = useSearchParams();
  const initialCategory = (searchParams.get("category") as LookCategory) || "hairstyle";

  const [category, setCategory] = useState<LookCategory>(initialCategory);
  const [image, setImage] = useState<string | null>(null);
  const [preferences, setPreferences] = useState("");
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [recommendations, setRecommendations] = useState<StyleRecommendation[]>([]);
  const [previewsByTitle, setPreviewsByTitle] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [generatingPreviewTitle, setGeneratingPreviewTitle] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [step, setStep] = useState<"upload" | "results">("upload");

  const handleAnalyze = useCallback(async () => {
    setLoading(true);
    setError(null);
    setAnalysis(null);
    setRecommendations([]);
    setPreviewsByTitle({});
    setGeneratingPreviewTitle(null);

    try {
      let analysisData: AnalysisResult | null = null;

      if (image) {
        const analyzeRes = await fetch("/api/analyze", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ image, category }),
        });
        const analyzeJson = await analyzeRes.json();
        if (!analyzeRes.ok) throw new Error(analyzeJson.error);
        analysisData = analyzeJson.analysis;
        setAnalysis(analysisData);
      }

      const recommendRes = await fetch("/api/recommend", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          category,
          analysis: analysisData,
          preferences: preferences || undefined,
        }),
      });
      const recommendJson = await recommendRes.json();
      if (!recommendRes.ok) throw new Error(recommendJson.error);

      setRecommendations(recommendJson.recommendations);
      setStep("results");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }, [image, category, preferences]);

  const handleGeneratePreview = useCallback(
    async (rec: StyleRecommendation) => {
      if (!image) {
        setError("Please upload your photo first to preview looks on your face.");
        return;
      }

      setGeneratingPreviewTitle(rec.title);
      setError(null);
      try {
        const res = await fetch("/api/generate-preview", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            lookTitle: rec.title,
            category,
            description: rec.description,
            image,
          }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error);
        setPreviewsByTitle((prev) => ({ ...prev, [rec.title]: data.imageUrl }));
      } catch (err) {
        setError(err instanceof Error ? err.message : "Preview generation failed");
      } finally {
        setGeneratingPreviewTitle(null);
      }
    },
    [category, image]
  );

  const catalogLooks = LOOK_CATALOG.filter((l) => l.category === category);

  return (
    <div className="mx-auto max-w-6xl px-6 py-12">
      <div className="mb-10 text-center">
        <h1 className="mb-3 text-3xl font-bold text-rose-950 md:text-4xl">
          Virtual Try-On Studio
        </h1>
        <p className="text-rose-900/50">
          Upload your photo, pick a category, and let AI find your perfect look
        </p>
      </div>

      {/* Category tabs */}
      <div className="mb-8 flex justify-center gap-2">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            onClick={() => {
              setCategory(cat);
              setStep("upload");
            }}
            className={`rounded-full px-6 py-2.5 text-sm font-medium transition-all ${
              category === cat
                ? "bg-gradient-to-r from-rose-500 to-pink-600 text-white shadow-md"
                : "bg-white text-rose-700 hover:bg-rose-50"
            }`}
          >
            {CATEGORY_LABELS[cat]}
          </button>
        ))}
      </div>

      <div className="grid gap-8 lg:grid-cols-2">
        {/* Left: Upload & preferences */}
        <div className="space-y-6">
          <PhotoUpload onImageSelect={setImage} currentImage={image} />

          <div>
            <label className="mb-2 block text-sm font-medium text-rose-900">
              Style preferences (optional)
            </label>
            <textarea
              value={preferences}
              onChange={(e) => setPreferences(e.target.value)}
              rows={3}
              placeholder="e.g. I prefer low-maintenance styles, love warm tones, planning an outdoor wedding..."
              className="w-full rounded-xl border border-rose-200 px-4 py-3 text-sm focus:border-rose-400 focus:outline-none focus:ring-2 focus:ring-rose-100"
            />
          </div>

          <button
            onClick={handleAnalyze}
            disabled={loading}
            className="w-full rounded-full bg-gradient-to-r from-rose-500 to-pink-600 py-3.5 text-sm font-semibold text-white shadow-md transition-all hover:shadow-lg disabled:opacity-50"
          >
            {loading ? "Analyzing with AI..." : image ? "Analyze & Get Recommendations" : "Get AI Recommendations"}
          </button>

          {error && (
            <div className="rounded-xl bg-red-50 p-4 text-sm text-red-600">
              {error}
              {error.includes("OPENAI_API_KEY") && (
                <p className="mt-1 text-xs">
                  Add your OpenAI API key to <code>.env.local</code> to enable AI features.
                </p>
              )}
            </div>
          )}
        </div>

        {/* Right: Results or catalog */}
        <div>
          {step === "results" ? (
            <LookResults
              analysis={analysis}
              recommendations={recommendations}
              previewsByTitle={previewsByTitle}
              hasUploadedPhoto={!!image}
              isLoading={loading}
              onGeneratePreview={handleGeneratePreview}
              generatingPreviewTitle={generatingPreviewTitle}
            />
          ) : (
            <div>
              <h3 className="mb-4 text-lg font-semibold text-rose-950">
                Popular {CATEGORY_LABELS[category]}
              </h3>
              <div className="grid gap-4 sm:grid-cols-2">
                {catalogLooks.map((look) => (
                  <div
                    key={look.id}
                    className="overflow-hidden rounded-xl border border-rose-100 bg-white shadow-sm transition-all hover:shadow-md"
                  >
                    <div className="relative aspect-[4/5]">
                      <Image
                        src={look.imageUrl}
                        alt={look.name}
                        fill
                        className="object-cover"
                        sizes="(max-width: 640px) 50vw, 25vw"
                      />
                    </div>
                    <div className="p-3">
                      <h4 className="font-medium text-rose-950">{look.name}</h4>
                      <p className="text-xs text-rose-900/50">{look.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {step === "results" && recommendations.length > 0 && (
        <div className="mt-12 text-center">
          <p className="mb-4 text-rose-900/60">Love a look? Book with a professional near you.</p>
          <Link
            href="/salons"
            className="inline-block rounded-full border border-rose-200 bg-white px-8 py-3 font-semibold text-rose-700 transition-all hover:bg-rose-50"
          >
            Find Beauty Professionals →
          </Link>
        </div>
      )}
    </div>
  );
}

export default function StudioPage() {
  return (
    <Suspense
      fallback={
        <div className="flex items-center justify-center py-32">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-rose-200 border-t-rose-500" />
        </div>
      }
    >
      <StudioContent />
    </Suspense>
  );
}
