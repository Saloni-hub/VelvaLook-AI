import ParlorCard from "@/components/ParlorCard";
import { PARLORS } from "@/lib/salons";

export default function ParlorsPage() {
  return (
    <div className="mx-auto max-w-6xl px-6 py-12">
      <div className="mb-10 text-center">
        <h1 className="mb-3 text-3xl font-bold text-rose-950 md:text-4xl">Partner Parlors</h1>
        <p className="text-rose-900/50">
          Each salon has its own look book, stylists, and cultural specialties — try their real work on your face
        </p>
      </div>
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {PARLORS.map((parlor) => (
          <ParlorCard key={parlor.id} parlor={parlor} />
        ))}
      </div>
    </div>
  );
}
