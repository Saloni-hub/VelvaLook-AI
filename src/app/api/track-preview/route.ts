import { NextRequest, NextResponse } from "next/server";
import { trackLookPreview } from "@/lib/db/store";

export async function POST(request: NextRequest) {
  const { lookId } = await request.json();
  if (!lookId) return NextResponse.json({ error: "lookId required" }, { status: 400 });
  await trackLookPreview(lookId);
  return NextResponse.json({ success: true });
}
