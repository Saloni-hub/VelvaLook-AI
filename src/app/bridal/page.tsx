"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import BookingModal from "@/components/BookingModal";
import type { BridalPackage, SalonProfessional } from "@/lib/types";
import { BRIDAL_PACKAGES, STYLISTS } from "@/lib/salons";
import { CULTURAL_LABELS } from "@/lib/types";

function BridalContent() {
  const searchParams = useSearchParams();
  const preselected = searchParams.get("package");

  const [packages, setPackages] = useState<BridalPackage[]>(BRIDAL_PACKAGES);
  const [selected, setSelected] = useState<BridalPackage | null>(null);
  const [selectedEvents, setSelectedEvents] = useState<string[]>([]);
  const [bookingStylist, setBookingStylist] = useState<SalonProfessional | null>(null);

  useEffect(() => {
    fetch("/api/bridal-packages")
      .then((r) => r.json())
      .then((d) => setPackages(d.packages));
  }, []);

  useEffect(() => {
    if (preselected) {
      const pkg = packages.find((p) => p.id === preselected);
      if (pkg) {
        setSelected(pkg);
        setSelectedEvents(pkg.events.map((e) => e.name));
      }
    }
  }, [preselected, packages]);

  const total = selected
    ? selected.events
        .filter((e) => selectedEvents.includes(e.name))
        .reduce((s, e) => s + e.price, 0)
    : 0;

  const bookPackage = () => {
    if (!selected) return;
    const stylist = STYLISTS.find((s) => s.parlorId === selected.parlorId && s.specialties.includes("bridal"));
    setBookingStylist(stylist ?? null);
  };

  return (
    <div className="mx-auto max-w-4xl px-6 py-12">
      <h1 className="mb-2 text-3xl font-bold text-rose-950">Bridal & Event Packages</h1>
      <p className="mb-8 text-rose-900/50">
        Build your wedding journey — trial, mehendi, sangeet, and wedding day in one flow
      </p>

      <div className="mb-8 grid gap-4 md:grid-cols-2">
        {packages.map((pkg) => (
          <button
            key={pkg.id}
            onClick={() => {
              setSelected(pkg);
              setSelectedEvents(pkg.events.map((e) => e.name));
            }}
            className={`rounded-2xl border p-5 text-left transition-all ${
              selected?.id === pkg.id ? "border-rose-500 bg-rose-50" : "border-rose-100 bg-white"
            }`}
          >
            <p className="text-xs font-medium text-rose-500">{pkg.parlorName}</p>
            <h3 className="font-semibold text-rose-950">{pkg.name}</h3>
            <p className="mt-1 text-xs text-rose-600">{CULTURAL_LABELS[pkg.culturalStyle]}</p>
            <p className="mt-2 text-lg font-bold text-rose-600">₹{pkg.totalPrice.toLocaleString()}</p>
            {pkg.includesTrial && <p className="mt-1 text-xs text-green-600">✓ Includes trial session</p>}
          </button>
        ))}
      </div>

      {selected && (
        <div className="rounded-2xl border border-rose-100 bg-white p-6">
          <h2 className="mb-4 text-xl font-semibold text-rose-950">Customize: {selected.name}</h2>
          <div className="space-y-3">
            {selected.events.map((event) => (
              <label key={event.name} className="flex cursor-pointer items-center gap-3 rounded-xl border border-rose-100 p-4">
                <input
                  type="checkbox"
                  checked={selectedEvents.includes(event.name)}
                  onChange={(e) => {
                    setSelectedEvents((prev) =>
                      e.target.checked ? [...prev, event.name] : prev.filter((n) => n !== event.name)
                    );
                  }}
                />
                <div className="flex-1">
                  <p className="font-medium text-rose-950">{event.name}</p>
                  <p className="text-sm text-rose-900/60">{event.service} · {event.duration}</p>
                </div>
                <p className="font-semibold text-rose-600">₹{event.price.toLocaleString()}</p>
              </label>
            ))}
          </div>
          <div className="mt-6 flex items-center justify-between">
            <p className="text-xl font-bold text-rose-950">Total: ₹{total.toLocaleString()}</p>
            <div className="flex gap-3">
              <Link href={`/parlors/${selected.parlorId === "parlor-3" ? "the-bridal-room" : "luxe-hair-studio"}`} className="text-sm text-rose-600 hover:underline">
                Try looks first →
              </Link>
              <button onClick={bookPackage} className="rounded-full bg-rose-600 px-6 py-2 text-sm font-medium text-white">
                Book Package
              </button>
            </div>
          </div>
        </div>
      )}

      <BookingModal
        professional={bookingStylist}
        onClose={() => setBookingStylist(null)}
        packageId={selected?.id}
        packageName={selected?.name}
        lookPreference={`Bridal package: ${selected?.name} — Events: ${selectedEvents.join(", ")}`}
      />
    </div>
  );
}

export default function BridalPage() {
  return (
    <Suspense fallback={<div className="py-32 text-center">Loading...</div>}>
      <BridalContent />
    </Suspense>
  );
}
