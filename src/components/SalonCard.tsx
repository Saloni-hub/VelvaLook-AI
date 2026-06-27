"use client";

import SafeImage from "@/components/SafeImage";
import type { SalonProfessional } from "@/lib/types";

interface SalonCardProps {
  professional: SalonProfessional;
  onBook: (professional: SalonProfessional) => void;
}

export default function SalonCard({ professional, onBook }: SalonCardProps) {
  return (
    <div className="rounded-2xl border border-rose-100 bg-white p-6 shadow-sm transition-all hover:border-rose-200 hover:shadow-md">
      <div className="mb-4 flex items-start gap-4">
        <SafeImage
          src={professional.imageUrl}
          alt={professional.name}
          width={64}
          height={64}
          fallbackKind="stylist"
          className="h-16 w-16 rounded-full object-cover ring-2 ring-rose-100"
        />
        <div className="flex-1">
          <h3 className="text-lg font-semibold text-rose-950">{professional.name}</h3>
          <p className="text-sm text-rose-600">{professional.title}</p>
          <p className="text-sm text-rose-900/50">
            {professional.salon} · {professional.location}
          </p>
        </div>
        <div className="text-right">
          <div className="flex items-center gap-1">
            <span className="text-sm font-semibold text-rose-950">{professional.rating}</span>
            <span className="text-amber-400">★</span>
          </div>
          <p className="text-xs text-rose-900/40">({professional.reviewCount} reviews)</p>
        </div>
      </div>

      <div className="mb-3 flex flex-wrap gap-1.5">
        {professional.specialties.map((s) => (
          <span
            key={s}
            className="rounded-full bg-rose-50 px-2.5 py-0.5 text-xs font-medium capitalize text-rose-600"
          >
            {s}
          </span>
        ))}
      </div>

      <div className="mb-4 flex flex-wrap gap-1.5">
        {professional.services.slice(0, 3).map((s) => (
          <span
            key={s}
            className="rounded-full border border-rose-100 px-2.5 py-0.5 text-xs text-rose-700"
          >
            {s}
          </span>
        ))}
        {professional.services.length > 3 && (
          <span className="text-xs text-rose-900/40">
            +{professional.services.length - 3} more
          </span>
        )}
      </div>

      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-rose-900/60">{professional.priceRange}</span>
        <button
          onClick={() => onBook(professional)}
          className="rounded-full bg-gradient-to-r from-rose-500 to-pink-600 px-5 py-2 text-sm font-medium text-white shadow-sm transition-all hover:shadow-md"
        >
          Book Now
        </button>
      </div>
    </div>
  );
}
