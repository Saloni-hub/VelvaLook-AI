import { NextRequest, NextResponse } from "next/server";
import { getProductsByParlor, RETAIL_PRODUCTS } from "@/lib/salons";
import { recommendProducts } from "@/lib/recommend-products";
import type { AnalysisResult } from "@/lib/types";

export async function POST(request: NextRequest) {
  const { parlorId, analysis } = await request.json();
  const products = parlorId
    ? getProductsByParlor(parlorId)
    : RETAIL_PRODUCTS;
  const recommended = recommendProducts(products, analysis as AnalysisResult | null);
  return NextResponse.json({ products: recommended });
}
