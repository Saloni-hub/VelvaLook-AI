import { NextResponse } from "next/server";
import { PARLORS } from "@/lib/salons";

export async function GET() {
  return NextResponse.json({ parlors: PARLORS });
}
