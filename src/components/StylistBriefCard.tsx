import type { StylistBrief } from "@/lib/types";

export default function StylistBriefCard({ brief }: { brief: StylistBrief }) {
  return (
    <div className="rounded-2xl border border-rose-200 bg-gradient-to-br from-rose-50 to-white p-6">
      <h3 className="mb-4 text-lg font-semibold text-rose-950">Stylist Brief — {brief.clientName}</h3>
      <div className="mb-4 grid gap-3 sm:grid-cols-2">
        <div className="rounded-lg bg-white p-3">
          <p className="text-xs font-medium text-rose-500">Appointment</p>
          <p className="text-sm text-rose-950">{brief.date} at {brief.time}</p>
        </div>
        <div className="rounded-lg bg-white p-3">
          <p className="text-xs font-medium text-rose-500">Service</p>
          <p className="text-sm text-rose-950">{brief.service}</p>
        </div>
      </div>
      {brief.packageName && (
        <p className="mb-3 text-sm text-rose-700">Package: <strong>{brief.packageName}</strong></p>
      )}
      {brief.analysis && (
        <div className="mb-4 rounded-lg bg-white p-4">
          <p className="mb-2 text-xs font-medium text-rose-500">Beauty Profile</p>
          <p className="text-sm text-rose-900/70">
            {brief.analysis.faceShape} face · {brief.analysis.skinTone} · {brief.analysis.hairType}
          </p>
          <p className="mt-2 text-sm text-rose-900/60">{brief.analysis.summary}</p>
        </div>
      )}
      {brief.chosenLook && (
        <div className="mb-4 rounded-lg bg-white p-4">
          <p className="mb-2 text-xs font-medium text-rose-500">Chosen Look</p>
          <p className="font-medium text-rose-950">{brief.chosenLook.title}</p>
          <p className="text-sm text-rose-900/60">{brief.chosenLook.description}</p>
          {brief.chosenLook.previewUrl && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={brief.chosenLook.previewUrl}
              alt="Look preview"
              className="mt-3 max-h-48 rounded-lg object-cover"
            />
          )}
        </div>
      )}
      {brief.preferences && (
        <p className="mb-2 text-sm"><span className="font-medium text-rose-700">Preferences:</span> {brief.preferences}</p>
      )}
      {brief.allergies.length > 0 && (
        <p className="text-sm text-amber-700">
          <span className="font-medium">Allergies:</span> {brief.allergies.join(", ")}
        </p>
      )}
    </div>
  );
}
