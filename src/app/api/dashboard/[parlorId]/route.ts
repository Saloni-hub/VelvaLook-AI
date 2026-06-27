import { NextResponse } from "next/server";
import { getBookings, getLookPreviewCounts } from "@/lib/db/store";
import { getLooksByParlor, getParlorById, PARLOR_LOOKS } from "@/lib/salons";
import type { DashboardStats } from "@/lib/types";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ parlorId: string }> }
) {
  const { parlorId } = await params;
  const parlor = getParlorById(parlorId);
  if (!parlor) {
    return NextResponse.json({ error: "Parlor not found" }, { status: 404 });
  }

  const bookings = await getBookings(parlorId);
  const previewCounts = await getLookPreviewCounts();
  const parlorLooks = getLooksByParlor(parlorId);

  const popularLooks = parlorLooks
    .map((look) => ({
      lookId: look.id,
      name: look.name,
      previews: previewCounts[look.id] ?? 0,
    }))
    .sort((a, b) => b.previews - a.previews)
    .slice(0, 5);

  const revenueEstimate = bookings.reduce((sum, b) => {
    const look = PARLOR_LOOKS.find((l) => l.name === b.service) ?? parlorLooks.find((l) => l.name === b.service);
    return sum + (look?.price ?? 5000);
  }, 0);

  const stats: DashboardStats = {
    parlorId,
    totalBookings: bookings.length,
    pendingBookings: bookings.filter((b) => b.status === "pending").length,
    completedBookings: bookings.filter((b) => b.status === "completed").length,
    popularLooks,
    leadsThisMonth: bookings.filter((b) => {
      const d = new Date(b.createdAt);
      const now = new Date();
      return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
    }).length,
    revenueEstimate,
  };

  return NextResponse.json({ stats, bookings, parlor });
}
