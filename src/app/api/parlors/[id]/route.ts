import { NextRequest, NextResponse } from "next/server";
import {
  getLooksByParlor,
  getPackagesByParlor,
  getParlorById,
  getParlorBySlug,
  getProductsByParlor,
  getReviewsByParlor,
  matchStylists,
} from "@/lib/salons";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const parlor = getParlorById(id) ?? getParlorBySlug(id);

  if (!parlor) {
    return NextResponse.json({ error: "Parlor not found" }, { status: 404 });
  }

  const { searchParams } = new URL(request.url);
  const category = searchParams.get("category");
  const cultural = searchParams.get("cultural");

  const stylists = matchStylists(
    parlor.id,
    category ?? undefined,
    cultural ?? undefined
  );

  return NextResponse.json({
    parlor,
    stylists,
    looks: getLooksByParlor(parlor.id),
    packages: getPackagesByParlor(parlor.id),
    products: getProductsByParlor(parlor.id),
    reviews: getReviewsByParlor(parlor.id),
  });
}
