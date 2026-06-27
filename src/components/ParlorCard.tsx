"use client";

import Link from "next/link";
import SafeImage from "@/components/SafeImage";
import type { Parlor } from "@/lib/types";
import { CULTURAL_LABELS } from "@/lib/types";

export default function ParlorCard({ parlor }: { parlor: Parlor }) {
  return (
    <Link
      href={`/parlors/${parlor.slug}`}
      className="group overflow-hidden rounded-2xl border border-rose-100 bg-white shadow-sm transition-all hover:border-rose-200 hover:shadow-lg"
    >
      <div className="relative h-40">
        <SafeImage
          src={parlor.imageUrl}
          alt={parlor.name}
          fill
          fallbackEmoji={parlor.logoEmoji}
          className="object-cover"
          sizes="400px"
        />
        {parlor.verified && (
          <span className="absolute left-3 top-3 rounded-full bg-white/90 px-2.5 py-1 text-xs font-semibold text-green-700">
            ✓ Verified
          </span>
        )}
      </div>
      <div className="p-5">
        <div className="mb-2 flex items-center gap-2">
          <span className="text-2xl">{parlor.logoEmoji}</span>
          <div>
            <h3 className="font-semibold text-rose-950 group-hover:text-rose-600">{parlor.name}</h3>
            <p className="text-xs text-rose-900/50">{parlor.location}</p>
          </div>
        </div>
        <p className="mb-3 text-sm text-rose-900/60">{parlor.tagline}</p>
        <div className="mb-3 flex flex-wrap gap-1.5">
          {parlor.culturalSpecialties.slice(0, 3).map((c) => (
            <span key={c} className="rounded-full bg-rose-50 px-2 py-0.5 text-xs text-rose-600">
              {CULTURAL_LABELS[c]}
            </span>
          ))}
        </div>
        <div className="flex items-center justify-between text-sm">
          <span className="font-medium text-rose-950">{parlor.rating} ★</span>
          <span className="text-rose-600">View salon →</span>
        </div>
      </div>
    </Link>
  );
}
