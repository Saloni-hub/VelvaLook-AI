import { NextRequest, NextResponse } from "next/server";
import type { BookingRequest } from "@/lib/types";
import { addBooking } from "@/lib/db/store";

export async function POST(request: NextRequest) {
  try {
    const body: BookingRequest = await request.json();

    if (!body.professionalId || !body.parlorId || !body.service || !body.date || !body.time || !body.clientName) {
      return NextResponse.json(
        { error: "Professional, parlor, service, date, time, and client name are required" },
        { status: 400 }
      );
    }

    const booking = await addBooking({
      ...body,
      bookingId: `VL-${Date.now()}`,
      status: "pending",
      createdAt: new Date().toISOString(),
    });

    return NextResponse.json({
      success: true,
      message: "Booking confirmed! Your stylist will review your brief before the appointment.",
      bookingId: booking.bookingId,
      booking,
    });
  } catch {
    return NextResponse.json({ error: "Booking failed" }, { status: 500 });
  }
}
