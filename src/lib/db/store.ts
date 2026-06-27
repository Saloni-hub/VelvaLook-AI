import { promises as fs } from "fs";
import path from "path";
import type { BookingRecord, ClientProfile } from "@/lib/types";

const DATA_DIR = path.join(process.cwd(), "data");

interface StoreData {
  bookings: BookingRecord[];
  clients: ClientProfile[];
  lookPreviewCounts: Record<string, number>;
}

const defaultData: StoreData = {
  bookings: [],
  clients: [],
  lookPreviewCounts: {},
};

async function ensureDataDir() {
  await fs.mkdir(DATA_DIR, { recursive: true });
}

async function readStore(): Promise<StoreData> {
  await ensureDataDir();
  const filePath = path.join(DATA_DIR, "store.json");
  try {
    const raw = await fs.readFile(filePath, "utf-8");
    return { ...defaultData, ...JSON.parse(raw) };
  } catch {
    return { ...defaultData };
  }
}

async function writeStore(data: StoreData) {
  await ensureDataDir();
  const filePath = path.join(DATA_DIR, "store.json");
  await fs.writeFile(filePath, JSON.stringify(data, null, 2), "utf-8");
}

export async function getBookings(parlorId?: string) {
  const store = await readStore();
  if (parlorId) return store.bookings.filter((b) => b.parlorId === parlorId);
  return store.bookings;
}

export async function getBookingById(bookingId: string) {
  const store = await readStore();
  return store.bookings.find((b) => b.bookingId === bookingId);
}

export async function addBooking(booking: BookingRecord) {
  const store = await readStore();
  store.bookings.push(booking);
  await writeStore(store);
  return booking;
}

export async function updateBookingStatus(
  bookingId: string,
  status: BookingRecord["status"]
) {
  const store = await readStore();
  const idx = store.bookings.findIndex((b) => b.bookingId === bookingId);
  if (idx === -1) return null;
  store.bookings[idx].status = status;
  await writeStore(store);
  return store.bookings[idx];
}

export async function getClients() {
  const store = await readStore();
  return store.clients;
}

export async function getClientById(id: string) {
  const store = await readStore();
  return store.clients.find((c) => c.id === id);
}

export async function saveClient(client: ClientProfile) {
  const store = await readStore();
  const idx = store.clients.findIndex((c) => c.id === client.id);
  if (idx >= 0) store.clients[idx] = client;
  else store.clients.push(client);
  await writeStore(store);
  return client;
}

export async function trackLookPreview(lookId: string) {
  const store = await readStore();
  store.lookPreviewCounts[lookId] = (store.lookPreviewCounts[lookId] ?? 0) + 1;
  await writeStore(store);
}

export async function getLookPreviewCounts() {
  const store = await readStore();
  return store.lookPreviewCounts;
}
