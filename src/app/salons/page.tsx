"use client";

import { useMemo, useState } from "react";
import SalonCard from "@/components/SalonCard";
import BookingModal from "@/components/BookingModal";
import { SALON_PROFESSIONALS } from "@/lib/salons";
import type { LookCategory, SalonProfessional } from "@/lib/types";

const FILTERS: { value: LookCategory | "all"; label: string }[] = [
  { value: "all", label: "All" },
  { value: "hairstyle", label: "Hairstylists" },
  { value: "makeup", label: "Makeup Artists" },
  { value: "bridal", label: "Bridal Specialists" },
];

export default function SalonsPage() {
  const [filter, setFilter] = useState<LookCategory | "all">("all");
  const [search, setSearch] = useState("");
  const [bookingPro, setBookingPro] = useState<SalonProfessional | null>(null);

  const filtered = useMemo(() => {
    return SALON_PROFESSIONALS.filter((pro) => {
      const matchesFilter =
        filter === "all" || pro.specialties.includes(filter);
      const matchesSearch =
        !search ||
        pro.name.toLowerCase().includes(search.toLowerCase()) ||
        pro.salon.toLowerCase().includes(search.toLowerCase()) ||
        pro.location.toLowerCase().includes(search.toLowerCase());
      return matchesFilter && matchesSearch;
    });
  }, [filter, search]);

  return (
    <div className="mx-auto max-w-6xl px-6 py-12">
      <div className="mb-10 text-center">
        <h1 className="mb-3 text-3xl font-bold text-rose-950 md:text-4xl">
          Find Beauty Professionals
        </h1>
        <p className="text-rose-900/50">
          Connect with verified stylists and artists — book your try-on look in real life
        </p>
      </div>

      {/* Search & filters */}
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by name, salon, or location..."
          className="w-full rounded-xl border border-rose-200 px-4 py-2.5 text-sm focus:border-rose-400 focus:outline-none focus:ring-2 focus:ring-rose-100 sm:max-w-sm"
        />
        <div className="flex flex-wrap gap-2">
          {FILTERS.map((f) => (
            <button
              key={f.value}
              onClick={() => setFilter(f.value)}
              className={`rounded-full px-4 py-2 text-sm font-medium transition-all ${
                filter === f.value
                  ? "bg-rose-500 text-white"
                  : "bg-white text-rose-700 hover:bg-rose-50"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Results */}
      {filtered.length === 0 ? (
        <div className="py-16 text-center text-rose-900/50">
          No professionals found. Try adjusting your search or filters.
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2">
          {filtered.map((pro) => (
            <SalonCard key={pro.id} professional={pro} onBook={setBookingPro} />
          ))}
        </div>
      )}

      <BookingModal professional={bookingPro} onClose={() => setBookingPro(null)} />
    </div>
  );
}
