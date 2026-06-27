"use client";

import { useState } from "react";
import SafeImage from "@/components/SafeImage";
import Link from "next/link";
import type { SalonProfessional, StylistBrief } from "@/lib/types";

interface BookingModalProps {
  professional: SalonProfessional | null;
  onClose: () => void;
  lookPreference?: string;
  stylistBrief?: StylistBrief;
  packageId?: string;
  packageName?: string;
}

export default function BookingModal({
  professional,
  onClose,
  lookPreference,
  stylistBrief,
  packageId,
  packageName,
}: BookingModalProps) {
  const [clientName, setClientName] = useState(stylistBrief?.clientName ?? "");
  const [clientEmail, setClientEmail] = useState(stylistBrief?.clientEmail ?? "");
  const [service, setService] = useState(stylistBrief?.service ?? "");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [notes, setNotes] = useState(lookPreference || stylistBrief?.preferences || "");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState<string | null>(null);
  const [bookingId, setBookingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  if (!professional) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const brief: StylistBrief = {
      clientName,
      clientEmail,
      analysis: stylistBrief?.analysis,
      chosenLook: stylistBrief?.chosenLook,
      preferences: notes,
      allergies: stylistBrief?.allergies ?? [],
      service,
      date,
      time,
      packageName,
    };

    try {
      const res = await fetch("/api/book", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          professionalId: professional.id,
          parlorId: professional.parlorId,
          service,
          date,
          time,
          clientName,
          clientEmail,
          lookPreference: notes,
          notes,
          packageId,
          stylistBrief: brief,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      setBookingId(data.bookingId);
      setSuccess(data.message);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Booking failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm">
      <div className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl">
        {success ? (
          <div className="text-center">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-green-50 text-3xl">✓</div>
            <h3 className="mb-2 text-xl font-semibold text-rose-950">Booking Confirmed!</h3>
            <p className="mb-4 text-sm text-rose-900/60">{success}</p>
            {bookingId && (
              <Link
                href={`/brief/${bookingId}`}
                className="mb-4 block text-sm font-medium text-rose-600 hover:underline"
              >
                View stylist brief →
              </Link>
            )}
            <button onClick={onClose} className="rounded-full bg-rose-500 px-6 py-2 text-sm font-medium text-white">
              Done
            </button>
          </div>
        ) : (
          <>
            <div className="mb-6 flex items-center justify-between">
              <h3 className="text-xl font-semibold text-rose-950">Book Appointment</h3>
              <button onClick={onClose} className="text-rose-400 hover:text-rose-600" aria-label="Close">✕</button>
            </div>

            {stylistBrief?.chosenLook && (
              <p className="mb-4 rounded-lg bg-rose-50 p-3 text-sm text-rose-700">
                Booking look: <strong>{stylistBrief.chosenLook.title}</strong>
                {packageName && <> · Package: <strong>{packageName}</strong></>}
              </p>
            )}

            <div className="mb-6 flex items-center gap-3 rounded-xl bg-rose-50 p-3">
              <SafeImage
                src={professional.imageUrl}
                alt={professional.name}
                width={48}
                height={48}
                fallbackKind="stylist"
                className="h-12 w-12 rounded-full object-cover"
              />
              <div>
                <p className="font-medium text-rose-950">{professional.name}</p>
                <p className="text-sm text-rose-900/50">{professional.salon}</p>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="mb-1 block text-sm font-medium text-rose-900">Your name</label>
                <input
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                  required
                  className="w-full rounded-xl border border-rose-200 px-4 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-rose-900">Email</label>
                <input
                  type="email"
                  value={clientEmail}
                  onChange={(e) => setClientEmail(e.target.value)}
                  className="w-full rounded-xl border border-rose-200 px-4 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-rose-900">Service</label>
                <select
                  value={service}
                  onChange={(e) => setService(e.target.value)}
                  required
                  className="w-full rounded-xl border border-rose-200 px-4 py-2.5 text-sm"
                >
                  <option value="">Select a service</option>
                  {professional.services.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-rose-900">Date</label>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  required
                  min={new Date().toISOString().split("T")[0]}
                  className="w-full rounded-xl border border-rose-200 px-4 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-rose-900">Time</label>
                <select
                  value={time}
                  onChange={(e) => setTime(e.target.value)}
                  required
                  className="w-full rounded-xl border border-rose-200 px-4 py-2.5 text-sm"
                >
                  <option value="">Select a time</option>
                  {professional.availableSlots.map((slot) => (
                    <option key={slot} value={slot}>{slot}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-rose-900">Notes for stylist</label>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  rows={3}
                  className="w-full rounded-xl border border-rose-200 px-4 py-2.5 text-sm"
                />
              </div>
              {error && <p className="text-sm text-red-500">{error}</p>}
              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-full bg-gradient-to-r from-rose-500 to-pink-600 py-3 text-sm font-semibold text-white disabled:opacity-50"
              >
                {loading ? "Confirming..." : "Confirm Booking"}
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
