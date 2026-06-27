import { NextRequest, NextResponse } from "next/server";
import type { BookingRequest } from "@/lib/types";

const bookings: BookingRequest[] = [];

export async function POST(request: NextRequest) {
  try {
    const body: BookingRequest = await request.json();

    if (!body.professionalId || !body.service || !body.date || !body.time) {
      return NextResponse.json(
        { error: "Professional, service, date, and time are required" },
        { status: 400 }
      );
    }

    bookings.push(body);

    return NextResponse.json({
      success: true,
      message: "Booking confirmed! Your beauty professional will contact you shortly.",
      bookingId: `GLM-${Date.now()}`,
    });
  } catch {
    return NextResponse.json({ error: "Booking failed" }, { status: 500 });
  }
}
