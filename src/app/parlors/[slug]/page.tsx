"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import BookingModal from "@/components/BookingModal";
import PhotoUpload from "@/components/PhotoUpload";
import ProductUpsell from "@/components/ProductUpsell";
import SafeImage from "@/components/SafeImage";
import { getPortfolioHint, getTryOnShortLabel } from "@/lib/try-on-copy";
import type {
  AnalysisResult,
  BridalPackage,
  CulturalStyle,
  LookCategory,
  Parlor,
  ParlorLook,
  ParlorReview,
  RetailProduct,
  SalonProfessional,
  StylistBrief,
  StyleRecommendation,
} from "@/lib/types";
import { CULTURAL_LABELS } from "@/lib/types";

export default function ParlorDetailPage() {
  const params = useParams();
  const slug = params.slug as string;

  const [parlor, setParlor] = useState<Parlor | null>(null);
  const [looks, setLooks] = useState<ParlorLook[]>([]);
  const [stylists, setStylists] = useState<SalonProfessional[]>([]);
  const [packages, setPackages] = useState<BridalPackage[]>([]);
  const [products, setProducts] = useState<RetailProduct[]>([]);
  const [reviews, setReviews] = useState<ParlorReview[]>([]);
  const [category, setCategory] = useState<LookCategory | "all">("all");
  const [cultural, setCultural] = useState<CulturalStyle | "all">("all");
  const [images, setImages] = useState<string[]>([]);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [recommendations, setRecommendations] = useState<StyleRecommendation[]>([]);
  const [previewsByTitle, setPreviewsByTitle] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [generatingTitle, setGeneratingTitle] = useState<string | null>(null);
  const [recommendError, setRecommendError] = useState<string | null>(null);
  const [bookingStylist, setBookingStylist] = useState<SalonProfessional | null>(null);
  const [brief, setBrief] = useState<StylistBrief | undefined>();

  useEffect(() => {
    fetch(`/api/parlors/${slug}`)
      .then((r) => r.json())
      .then((data) => {
        setParlor(data.parlor);
        setLooks(data.looks);
        setStylists(data.stylists);
        setPackages(data.packages);
        setProducts(data.products);
        setReviews(data.reviews);
      });
  }, [slug]);

  const analyzeAndRecommend = useCallback(async () => {
    if (!parlor) return;
    setLoading(true);
    setRecommendError(null);
    try {
      let analysisData: AnalysisResult | null = null;
      const effectiveCategory = category === "all" ? parlor.categories[0] : category;
      if (images.length > 0) {
        const res = await fetch("/api/analyze", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ images, category: effectiveCategory }),
        });
        const json = await res.json();
        if (res.ok) {
          analysisData = json.analysis;
          setAnalysis(analysisData);
        }
      }
      const recRes = await fetch("/api/recommend-parlor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          parlorId: parlor.id,
          category: category === "all" ? undefined : category,
          culturalStyle: cultural === "all" ? undefined : cultural,
          analysis: analysisData,
        }),
      });
      const recJson = await recRes.json();
      if (recRes.ok) {
        setRecommendations(recJson.recommendations);
      } else {
        setRecommendations([]);
        setRecommendError(recJson.error ?? "Could not get recommendations");
      }
    } finally {
      setLoading(false);
    }
  }, [parlor, images, category, cultural]);

  const tryLook = useCallback(
    async (rec: StyleRecommendation) => {
      if (images.length === 0) return;
      setGeneratingTitle(rec.title);
      try {
        const previewCategory =
          rec.category ?? (category === "all" ? "bridal" : category);
        const res = await fetch("/api/generate-preview", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            lookTitle: rec.title,
            category: previewCategory,
            description: rec.description,
            images,
            imageIndex: activeImageIndex,
          }),
        });
        const data = await res.json();
        if (res.ok) {
          setPreviewsByTitle((p) => ({ ...p, [rec.title]: data.imageUrl }));
          if (rec.parlorLookId) {
            fetch("/api/track-preview", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ lookId: rec.parlorLookId }),
            });
          }
        }
      } finally {
        setGeneratingTitle(null);
      }
    },
    [images, activeImageIndex, category]
  );

  const bookLook = (rec: StyleRecommendation) => {
    const stylist = stylists.find((s) => s.id === rec.stylistId) ?? stylists[0];
    if (!stylist) return;
    setBrief({
      clientName: "",
      analysis: analysis ?? undefined,
      chosenLook: {
        title: rec.title,
        previewUrl: previewsByTitle[rec.title],
        description: rec.description,
        parlorLookId: rec.parlorLookId,
      },
      preferences: "",
      allergies: [],
      service: rec.salonServices[0] ?? stylist.services[0],
      date: "",
      time: "",
    });
    setBookingStylist(stylist);
  };

  if (!parlor) {
    return <div className="py-32 text-center text-rose-900/50">Loading parlor...</div>;
  }

  const filteredLooks = looks.filter((l) => {
    if (category !== "all" && l.category !== category) return false;
    if (cultural !== "all" && l.culturalStyle !== cultural) return false;
    return true;
  });

  const brandStyle = { borderColor: parlor.brandColor };

  const categoryFilters = (["all", ...parlor.categories] as const);
  const effectiveTryOnCategory: LookCategory =
    category === "all" ? parlor.categories[0] : category;

  return (
    <div>
      <div className="border-b-4" style={{ borderColor: parlor.brandColor }}>
        <div className="relative mx-auto max-w-6xl px-6 py-12">
          <div className="flex flex-wrap items-start gap-6">
            <span className="text-5xl">{parlor.logoEmoji}</span>
            <div className="flex-1">
              <div className="mb-2 flex flex-wrap items-center gap-2">
                <h1 className="text-3xl font-bold text-rose-950">{parlor.name}</h1>
                {parlor.verified && (
                  <span className="rounded-full bg-green-50 px-3 py-1 text-xs font-semibold text-green-700">✓ Verified Parlor</span>
                )}
              </div>
              <p className="text-lg text-rose-600">{parlor.tagline}</p>
              <p className="mt-2 text-sm text-rose-900/60">{parlor.location} · {parlor.phone}</p>
              <p className="mt-3 max-w-2xl text-sm text-rose-900/70">{parlor.description}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                {parlor.culturalSpecialties.map((c) => (
                  <span key={c} className="rounded-full bg-rose-50 px-3 py-1 text-xs font-medium text-rose-600">
                    {CULTURAL_LABELS[c]}
                  </span>
                ))}
              </div>
            </div>
            <div className="text-right">
              <p className="text-2xl font-bold text-rose-950">{parlor.rating} ★</p>
              <p className="text-sm text-rose-900/50">{parlor.reviewCount} reviews</p>
              <Link href={`/dashboard/${parlor.id}`} className="mt-2 block text-xs text-rose-500 hover:underline">
                Parlor dashboard →
              </Link>
            </div>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-6xl space-y-12 px-6 py-12">
        {/* Salon Look Book */}
        <section>
          <h2 className="mb-4 text-2xl font-bold text-rose-950">Salon Look Book</h2>
          <p className="mb-6 text-sm text-rose-900/50">{getPortfolioHint(category)}</p>

          <div className="mb-4 flex flex-wrap gap-2">
            {categoryFilters.map((c) => (
              <button
                key={c}
                onClick={() => {
                  setCategory(c);
                  setRecommendations([]);
                  setRecommendError(null);
                }}
                className={`rounded-full px-4 py-2 text-sm capitalize ${category === c ? "bg-rose-600 text-white" : "bg-rose-50 text-rose-700"}`}
              >
                {c === "all" ? "All" : c === "hair-color" ? "Hair Color" : c === "nails" ? "Nails" : c}
              </button>
            ))}
          </div>
          <div className="mb-6 flex flex-wrap gap-2">
            <span className="text-sm text-rose-900/50">Culture:</span>
            {(["all", ...parlor.culturalSpecialties] as const).map((c) => (
              <button
                key={c}
                onClick={() => setCultural(c)}
                className={`rounded-full px-3 py-1 text-xs ${cultural === c ? "bg-rose-600 text-white" : "bg-white text-rose-700 border border-rose-200"}`}
              >
                {c === "all" ? "All" : CULTURAL_LABELS[c]}
              </button>
            ))}
          </div>

          <PhotoUpload
            images={images}
            onImagesChange={setImages}
            activeIndex={activeImageIndex}
            onActiveIndexChange={setActiveImageIndex}
            category={category === "all" ? undefined : category}
          />
          {images.length > 0 && (
            <button
              onClick={analyzeAndRecommend}
              disabled={loading}
              className="mb-6 rounded-full px-6 py-2 text-sm font-medium text-white disabled:opacity-50"
              style={{ backgroundColor: parlor.brandColor }}
            >
              {loading ? "Analyzing..." : "Get AI picks from this salon"}
            </button>
          )}

          {recommendError && (
            <p className="mb-6 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
              {recommendError}
            </p>
          )}

          {recommendations.length > 0 && (
            <div className="mb-8 space-y-4">
              {recommendations.map((rec) => (
                <div key={rec.title} className="rounded-2xl border bg-white p-5" style={brandStyle}>
                  <div className="flex justify-between gap-4">
                    <div>
                      <h4 className="font-semibold text-rose-950">{rec.title}</h4>
                      <p className="text-sm text-rose-900/60">{rec.description}</p>
                    </div>
                    <div className="flex shrink-0 gap-2">
                      {images.length > 0 && !previewsByTitle[rec.title] && (
                        <button onClick={() => tryLook(rec)} className="rounded-full bg-rose-50 px-3 py-1 text-xs text-rose-600">
                          {generatingTitle === rec.title
                            ? "..."
                            : getTryOnShortLabel(rec.category ?? effectiveTryOnCategory)}
                        </button>
                      )}
                      <button onClick={() => bookLook(rec)} className="rounded-full bg-rose-600 px-3 py-1 text-xs text-white">
                        Book
                      </button>
                    </div>
                  </div>
                  {previewsByTitle[rec.title] && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={previewsByTitle[rec.title]} alt="" className="mt-3 max-h-64 rounded-xl object-cover" />
                  )}
                </div>
              ))}
            </div>
          )}

          {filteredLooks.length === 0 ? (
            <p className="rounded-xl border border-rose-100 bg-rose-50/50 px-4 py-8 text-center text-sm text-rose-900/60">
              No {category === "all" ? "" : `${category} `}looks in this parlor&apos;s portfolio yet.
            </p>
          ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filteredLooks.map((look) => (
              <div key={look.id} className="overflow-hidden rounded-xl border border-rose-100 bg-white">
                <SafeImage
                  src={look.imageUrl}
                  alt={look.name}
                  width={400}
                  height={300}
                  fallbackKind={look.category}
                  className="h-48 w-full object-cover"
                />
                <div className="p-4">
                  <p className="font-medium text-rose-950">{look.name}</p>
                  <p className="text-xs text-rose-500">by {look.stylistName}</p>
                  <p className="mt-1 text-xs text-rose-900/50">{look.description}</p>
                  <p className="mt-2 text-sm font-semibold text-rose-600">₹{look.price.toLocaleString()} · {look.duration}</p>
                </div>
              </div>
            ))}
          </div>
          )}
        </section>

        {/* Before/After */}
        {parlor.beforeAfterGallery.length > 0 && (
          <section>
            <h2 className="mb-4 text-2xl font-bold text-rose-950">Real Results</h2>
            <div className="grid gap-6 md:grid-cols-2">
              {parlor.beforeAfterGallery.map((ba, i) => (
                <div key={i} className="rounded-xl border border-rose-100 bg-white p-4">
                  <div className="grid grid-cols-2 gap-2">
                    <SafeImage src={ba.before} alt="Before" width={200} height={250} fallbackKind="bridal" className="rounded-lg object-cover" />
                    <SafeImage src={ba.after} alt="After" width={200} height={250} fallbackKind="bridal" className="rounded-lg object-cover" />
                  </div>
                  <p className="mt-2 text-sm text-rose-900/60">{ba.caption}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Stylist matching */}
        <section>
          <h2 className="mb-4 text-2xl font-bold text-rose-950">Match with a Stylist</h2>
          <div className="grid gap-4 md:grid-cols-2">
            {stylists.map((s) => (
              <div key={s.id} className="flex gap-4 rounded-xl border border-rose-100 bg-white p-4">
                <SafeImage src={s.imageUrl} alt={s.name} width={64} height={64} fallbackKind="stylist" className="rounded-full object-cover" />
                <div className="flex-1">
                  <p className="font-semibold text-rose-950">{s.name}</p>
                  <p className="text-sm text-rose-600">{s.title}</p>
                  <p className="text-xs text-rose-900/50">{s.rating} ★ · {s.priceRange}</p>
                  <button
                    onClick={() => { setBookingStylist(s); setBrief(undefined); }}
                    className="mt-2 rounded-full bg-rose-600 px-4 py-1 text-xs text-white"
                  >
                    Book {s.name.split(" ")[0]}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Bridal packages */}
        {packages.length > 0 && (
          <section>
            <h2 className="mb-4 text-2xl font-bold text-rose-950">Bridal Packages</h2>
            <div className="grid gap-4 md:grid-cols-2">
              {packages.map((pkg) => (
                <div key={pkg.id} className="rounded-xl border border-rose-100 bg-white p-5">
                  <h3 className="font-semibold text-rose-950">{pkg.name}</h3>
                  <p className="text-sm text-rose-900/60">{pkg.description}</p>
                  <p className="mt-2 text-lg font-bold text-rose-600">₹{pkg.totalPrice.toLocaleString()}</p>
                  <ul className="mt-3 space-y-1">
                    {pkg.events.map((e) => (
                      <li key={e.name} className="text-xs text-rose-900/70">• {e.name} — {e.service} (₹{e.price.toLocaleString()})</li>
                    ))}
                  </ul>
                  <Link href={`/bridal?package=${pkg.id}`} className="mt-4 inline-block text-sm font-medium text-rose-600 hover:underline">
                    Build this package →
                  </Link>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Retail */}
        {products.length > 0 && (
          <ProductUpsell products={products} parlorName={parlor.name} />
        )}

        {/* Reviews */}
        <section>
          <h2 className="mb-4 text-2xl font-bold text-rose-950">Verified Reviews</h2>
          <div className="space-y-3">
            {reviews.map((r) => (
              <div key={r.id} className="rounded-xl border border-rose-100 bg-white p-4">
                <div className="flex justify-between">
                  <p className="font-medium text-rose-950">{r.clientName}</p>
                  <p className="text-sm">{r.rating} ★ {r.verified && <span className="text-green-600">✓</span>}</p>
                </div>
                <p className="mt-1 text-sm text-rose-900/60">{r.comment}</p>
              </div>
            ))}
          </div>
        </section>
      </div>

      <BookingModal professional={bookingStylist} onClose={() => setBookingStylist(null)} stylistBrief={brief} />
    </div>
  );
}
