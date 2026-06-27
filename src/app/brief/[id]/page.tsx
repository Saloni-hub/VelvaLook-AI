"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import StylistBriefCard from "@/components/StylistBriefCard";
import type { BookingRecord, Parlor, SalonProfessional, StylistBrief } from "@/lib/types";

export default function BriefPage() {
  const params = useParams();
  const id = params.id as string;

  const [brief, setBrief] = useState<StylistBrief | null>(null);
  const [booking, setBooking] = useState<BookingRecord | null>(null);
  const [parlor, setParlor] = useState<Parlor | null>(null);
  const [stylist, setStylist] = useState<SalonProfessional | null>(null);

  useEffect(() => {
    fetch(`/api/bookings/${id}`)
      .then((r) => r.json())
      .then((d) => {
        setBrief(d.brief);
        setBooking(d.booking);
        setParlor(d.parlor);
        setStylist(d.stylist);
      });
  }, [id]);

  if (!brief) {
    return <div className="py-32 text-center text-rose-900/50">Loading stylist brief...</div>;
  }

  return (
    <div className="mx-auto max-w-3xl px-6 py-12">
      <Link href={parlor ? `/dashboard/${parlor.id}` : "/parlors"} className="mb-6 inline-block text-sm text-rose-600 hover:underline">
        ← Back to dashboard
      </Link>
      <h1 className="mb-2 text-2xl font-bold text-rose-950">Pre-Appointment Stylist Brief</h1>
      {stylist && (
        <p className="mb-6 text-sm text-rose-900/60">
          Stylist: <strong>{stylist.name}</strong> at {parlor?.name}
        </p>
      )}
      <StylistBriefCard brief={brief} />
      {booking && (
        <p className="mt-4 text-center text-xs text-rose-900/40">Booking {booking.bookingId} · {booking.status}</p>
      )}
    </div>
  );
}
