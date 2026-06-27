import { NextResponse } from "next/server";
import { getBookingById } from "@/lib/db/store";
import { getParlorById, STYLISTS } from "@/lib/salons";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const booking = await getBookingById(id);
  if (!booking) {
    return NextResponse.json({ error: "Booking not found" }, { status: 404 });
  }

  const parlor = getParlorById(booking.parlorId);
  const stylist = STYLISTS.find((s) => s.id === booking.professionalId);

  return NextResponse.json({
    booking,
    parlor,
    stylist,
    brief: booking.stylistBrief,
  });
}
