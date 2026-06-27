import { NextRequest, NextResponse } from "next/server";
import { getBookings, updateBookingStatus } from "@/lib/db/store";

export async function GET(request: NextRequest) {
  const parlorId = new URL(request.url).searchParams.get("parlorId") ?? undefined;
  const bookings = await getBookings(parlorId);
  return NextResponse.json({ bookings });
}

export async function PATCH(request: NextRequest) {
  const { bookingId, status } = await request.json();
  if (!bookingId || !status) {
    return NextResponse.json({ error: "bookingId and status required" }, { status: 400 });
  }
  const updated = await updateBookingStatus(bookingId, status);
  if (!updated) return NextResponse.json({ error: "Booking not found" }, { status: 404 });
  return NextResponse.json({ booking: updated });
}
