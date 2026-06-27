"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import StylistBriefCard from "@/components/StylistBriefCard";
import type { BookingRecord, DashboardStats, Parlor } from "@/lib/types";

export default function DashboardPage() {
  const params = useParams();
  const parlorId = params.parlorId as string;

  const [parlor, setParlor] = useState<Parlor | null>(null);
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [bookings, setBookings] = useState<BookingRecord[]>([]);

  useEffect(() => {
    fetch(`/api/dashboard/${parlorId}`)
      .then((r) => r.json())
      .then((d) => {
        setParlor(d.parlor);
        setStats(d.stats);
        setBookings(d.bookings);
      });
  }, [parlorId]);

  const updateStatus = async (bookingId: string, status: BookingRecord["status"]) => {
    await fetch("/api/bookings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ bookingId, status }),
    });
    setBookings((prev) => prev.map((b) => (b.bookingId === bookingId ? { ...b, status } : b)));
  };

  if (!parlor || !stats) {
    return <div className="py-32 text-center text-rose-900/50">Loading dashboard...</div>;
  }

  return (
    <div className="mx-auto max-w-6xl px-6 py-12">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <p className="text-sm text-rose-500">Parlor Dashboard</p>
          <h1 className="text-3xl font-bold text-rose-950">{parlor.name}</h1>
        </div>
        <Link href={`/parlors/${parlor.slug}`} className="text-sm text-rose-600 hover:underline">
          View public page →
        </Link>
      </div>

      <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: "Total Bookings", value: stats.totalBookings },
          { label: "Pending", value: stats.pendingBookings },
          { label: "Leads This Month", value: stats.leadsThisMonth },
          { label: "Revenue Est.", value: `₹${stats.revenueEstimate.toLocaleString()}` },
        ].map((s) => (
          <div key={s.label} className="rounded-xl border border-rose-100 bg-white p-5">
            <p className="text-xs text-rose-500">{s.label}</p>
            <p className="text-2xl font-bold text-rose-950">{s.value}</p>
          </div>
        ))}
      </div>

      <div className="mb-8 grid gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-rose-100 bg-white p-5">
          <h2 className="mb-4 font-semibold text-rose-950">Popular Looks (try-on previews)</h2>
          {stats.popularLooks.length === 0 ? (
            <p className="text-sm text-rose-900/50">No preview data yet</p>
          ) : (
            <ul className="space-y-2">
              {stats.popularLooks.map((l) => (
                <li key={l.lookId} className="flex justify-between text-sm">
                  <span>{l.name}</span>
                  <span className="text-rose-600">{l.previews} previews</span>
                </li>
              ))}
            </ul>
          )}
        </div>
        <div className="rounded-xl border border-rose-100 bg-white p-5">
          <h2 className="mb-4 font-semibold text-rose-950">Quick Actions</h2>
          <ul className="space-y-2 text-sm text-rose-700">
            <li>• Manage look book on parlor page</li>
            <li>• Review stylist briefs before appointments</li>
            <li>• Track leads from virtual try-on</li>
          </ul>
        </div>
      </div>

      <h2 className="mb-4 text-xl font-semibold text-rose-950">Bookings & Stylist Briefs</h2>
      {bookings.length === 0 ? (
        <p className="text-rose-900/50">No bookings yet. Share your parlor page to get leads!</p>
      ) : (
        <div className="space-y-6">
          {bookings.map((b) => (
            <div key={b.bookingId} className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-rose-100 bg-white p-4">
                <div>
                  <p className="font-medium text-rose-950">{b.clientName}</p>
                  <p className="text-sm text-rose-900/60">{b.service} · {b.date} {b.time}</p>
                  <p className="text-xs text-rose-500">ID: {b.bookingId} · {b.status}</p>
                </div>
                <div className="flex gap-2">
                  <Link href={`/brief/${b.bookingId}`} className="rounded-full bg-rose-50 px-4 py-1 text-xs text-rose-600">
                    View Brief
                  </Link>
                  {b.status === "pending" && (
                    <button onClick={() => updateStatus(b.bookingId, "confirmed")} className="rounded-full bg-green-50 px-4 py-1 text-xs text-green-700">
                      Confirm
                    </button>
                  )}
                </div>
              </div>
              {b.stylistBrief && <StylistBriefCard brief={b.stylistBrief} />}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
