import { NextRequest, NextResponse } from "next/server";
import type { ClientProfile } from "@/lib/types";
import { getClientById, getClients, saveClient } from "@/lib/db/store";

export async function GET(request: NextRequest) {
  const id = new URL(request.url).searchParams.get("id");
  if (id) {
    const client = await getClientById(id);
    if (!client) return NextResponse.json({ error: "Not found" }, { status: 404 });
    return NextResponse.json({ client });
  }
  const clients = await getClients();
  return NextResponse.json({ clients });
}

export async function POST(request: NextRequest) {
  const body: ClientProfile = await request.json();
  if (!body.name || !body.email) {
    return NextResponse.json({ error: "Name and email required" }, { status: 400 });
  }
  const client = await saveClient({
    ...body,
    id: body.id || `client-${Date.now()}`,
    allergies: body.allergies ?? [],
    pastTreatments: body.pastTreatments ?? [],
    preferredLooks: body.preferredLooks ?? [],
    notes: body.notes ?? "",
  });
  return NextResponse.json({ client });
}
