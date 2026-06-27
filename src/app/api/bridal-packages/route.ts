import { NextResponse } from "next/server";
import {
  BRIDAL_PACKAGES,
  getPackagesByParlor,
  PARLORS,
} from "@/lib/salons";

export async function GET(request: Request) {
  const parlorId = new URL(request.url).searchParams.get("parlorId");
  const packages = parlorId ? getPackagesByParlor(parlorId) : BRIDAL_PACKAGES;
  return NextResponse.json({ packages, parlors: PARLORS });
}
