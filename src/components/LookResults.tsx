"use client";

import type { AnalysisResult, LookCategory, StyleRecommendation } from "@/lib/types";
import { getTryOnLabel } from "@/lib/try-on-copy";

interface LookResultsProps {
  analysis: AnalysisResult | null;
  recommendations: StyleRecommendation[];
  previewsByTitle: Record<string, string>;
  category?: LookCategory;
  hasUploadedPhoto?: boolean;
  isLoading?: boolean;
  onGeneratePreview?: (rec: StyleRecommendation) => void;
  generatingPreviewTitle?: string | null;
}

export default function LookResults({
  analysis,
  recommendations,
  previewsByTitle,
  category = "hairstyle",
  hasUploadedPhoto = false,
  isLoading,
  onGeneratePreview,
  generatingPreviewTitle,
}: LookResultsProps) {
  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-16">
        <div className="mb-4 h-12 w-12 animate-spin rounded-full border-4 border-rose-200 border-t-rose-500" />
        <p className="text-lg font-medium text-rose-950">Analyzing your beauty profile...</p>
        <p className="text-sm text-rose-900/50">Our AI stylist is crafting personalized recommendations</p>
      </div>
    );
  }

  if (!analysis && recommendations.length === 0) {
    return null;
  }

  const isNailsOnly = category === "nails";
  const tryOnLabel = getTryOnLabel(category);

  return (
    <div className="space-y-8">
      {analysis && (
        <div className="rounded-2xl border border-rose-100 bg-white p-6 shadow-sm">
          <h3 className="mb-4 text-lg font-semibold text-rose-950">Your Beauty Profile</h3>
          <div className="mb-4 grid gap-4 sm:grid-cols-3">
            {!isNailsOnly && <ProfileTag label="Face Shape" value={analysis.faceShape} />}
            <ProfileTag label="Skin Tone" value={analysis.skinTone} />
            {!isNailsOnly && <ProfileTag label="Hair Type" value={analysis.hairType} />}
            {isNailsOnly && analysis.nailState && <ProfileTag label="Nails" value={analysis.nailState} />}
          </div>
          {!isNailsOnly && (analysis.hairColor || analysis.nailState) && (
            <div className="mb-4 grid gap-4 sm:grid-cols-2">
              {analysis.hairColor && <ProfileTag label="Hair Color" value={analysis.hairColor} />}
              {analysis.nailState && <ProfileTag label="Nails" value={analysis.nailState} />}
            </div>
          )}
          {analysis.features.length > 0 && (
            <div className="mb-4 flex flex-wrap gap-2">
              {analysis.features.map((f) => (
                <span
                  key={f}
                  className="rounded-full bg-rose-50 px-3 py-1 text-xs font-medium text-rose-700"
                >
                  {f}
                </span>
              ))}
            </div>
          )}
          <p className="text-sm leading-relaxed text-rose-900/70">{analysis.summary}</p>
        </div>
      )}

      {recommendations.length > 0 && !hasUploadedPhoto && (
        <p className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          Upload your photos on the left to try these looks {isNailsOnly ? "on your hands" : "on your photo"}.
        </p>
      )}

      {recommendations.length > 0 && (
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-rose-950">AI Recommendations</h3>
          {recommendations.map((rec, i) => {
            const isGenerating = generatingPreviewTitle === rec.title;
            const preview = previewsByTitle[rec.title];

            return (
              <div
                key={rec.title}
                className="rounded-2xl border border-rose-100 bg-white p-6 shadow-sm transition-all hover:shadow-md"
              >
                <div className="mb-3 flex items-start justify-between gap-3">
                  <div>
                    <span className="mb-1 inline-block rounded-full bg-rose-100 px-2.5 py-0.5 text-xs font-medium text-rose-600">
                      #{i + 1} Pick
                    </span>
                    <h4 className="text-lg font-semibold text-rose-950">{rec.title}</h4>
                  </div>
                  {onGeneratePreview && !preview && (
                    <button
                      onClick={() => onGeneratePreview(rec)}
                      disabled={!hasUploadedPhoto || !!generatingPreviewTitle}
                      title={
                        hasUploadedPhoto
                          ? "Preview this look on your photo"
                          : `Upload your photo first to ${tryOnLabel.toLowerCase()}`
                      }
                      className="shrink-0 rounded-full bg-rose-50 px-4 py-1.5 text-xs font-medium text-rose-600 transition-colors hover:bg-rose-100 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {isGenerating ? "Applying look..." : tryOnLabel}
                    </button>
                  )}
                </div>

                {isGenerating && (
                  <div className="mb-4 flex items-center gap-3 rounded-xl bg-rose-50/50 p-4">
                    <div className="h-5 w-5 animate-spin rounded-full border-2 border-rose-200 border-t-rose-500" />
                    <p className="text-sm text-rose-900/60">Applying this look to your photo...</p>
                  </div>
                )}

                {preview && (
                  <div className="mb-4 overflow-hidden rounded-xl border border-rose-100">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={preview}
                      alt={`Preview of ${rec.title}`}
                      className="w-full object-cover"
                    />
                  </div>
                )}

                <p className="mb-3 text-sm leading-relaxed text-rose-900/70">{rec.description}</p>
                <div className="mb-3 rounded-lg bg-rose-50/50 p-3">
                  <p className="text-xs font-medium text-rose-600">Why it works for you</p>
                  <p className="text-sm text-rose-900/70">{rec.whyItWorks}</p>
                </div>
                <div className="flex flex-wrap gap-2">
                  {rec.salonServices.map((s) => (
                    <span
                      key={s}
                      className="rounded-full border border-rose-200 px-3 py-1 text-xs text-rose-700"
                    >
                      {s}
                    </span>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function ProfileTag({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg bg-rose-50/50 p-3">
      <p className="text-xs font-medium text-rose-500">{label}</p>
      <p className="text-sm font-medium capitalize text-rose-950">{value}</p>
    </div>
  );
}
