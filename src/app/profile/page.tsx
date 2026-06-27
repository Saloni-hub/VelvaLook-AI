"use client";

import { useEffect, useState } from "react";
import type { ClientProfile } from "@/lib/types";

export default function ProfilePage() {
  const [profile, setProfile] = useState<ClientProfile>({
    id: "",
    name: "",
    email: "",
    phone: "",
    allergies: [],
    pastTreatments: [],
    preferredLooks: [],
    notes: "",
  });
  const [allergyInput, setAllergyInput] = useState("");
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem("velvalook-profile");
    if (stored) setProfile(JSON.parse(stored));
  }, []);

  const save = async () => {
    setLoading(true);
    const toSave = { ...profile, id: profile.id || `client-${Date.now()}` };
    localStorage.setItem("velvalook-profile", JSON.stringify(toSave));
    await fetch("/api/clients", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(toSave),
    });
    setProfile(toSave);
    setSaved(true);
    setLoading(false);
    setTimeout(() => setSaved(false), 3000);
  };

  const addAllergy = () => {
    if (!allergyInput.trim()) return;
    setProfile((p) => ({ ...p, allergies: [...p.allergies, allergyInput.trim()] }));
    setAllergyInput("");
  };

  return (
    <div className="mx-auto max-w-2xl px-6 py-12">
      <h1 className="mb-2 text-3xl font-bold text-rose-950">My Beauty Profile</h1>
      <p className="mb-8 text-rose-900/50">Your stylists see this before every appointment</p>

      <div className="space-y-6 rounded-2xl border border-rose-100 bg-white p-6">
        <div>
          <label className="mb-1 block text-sm font-medium">Name</label>
          <input
            value={profile.name}
            onChange={(e) => setProfile((p) => ({ ...p, name: e.target.value }))}
            className="w-full rounded-xl border border-rose-200 px-4 py-2.5 text-sm"
          />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium">Email</label>
          <input
            type="email"
            value={profile.email}
            onChange={(e) => setProfile((p) => ({ ...p, email: e.target.value }))}
            className="w-full rounded-xl border border-rose-200 px-4 py-2.5 text-sm"
          />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium">Phone</label>
          <input
            value={profile.phone ?? ""}
            onChange={(e) => setProfile((p) => ({ ...p, phone: e.target.value }))}
            className="w-full rounded-xl border border-rose-200 px-4 py-2.5 text-sm"
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium">Allergies & sensitivities</label>
          <div className="mb-2 flex gap-2">
            <input
              value={allergyInput}
              onChange={(e) => setAllergyInput(e.target.value)}
              placeholder="e.g. ammonia, certain dyes"
              className="flex-1 rounded-xl border border-rose-200 px-4 py-2 text-sm"
            />
            <button onClick={addAllergy} type="button" className="rounded-xl bg-rose-50 px-4 text-sm text-rose-600">Add</button>
          </div>
          <div className="flex flex-wrap gap-2">
            {profile.allergies.map((a) => (
              <span key={a} className="rounded-full bg-amber-50 px-3 py-1 text-xs text-amber-800">{a}</span>
            ))}
          </div>
        </div>

        {profile.lastVisit && (
          <div className="rounded-xl bg-rose-50 p-4">
            <p className="text-xs font-medium text-rose-500">Last visit</p>
            <p className="text-sm text-rose-950">
              {profile.lastVisit.service} at {profile.lastVisit.parlorName} with {profile.lastVisit.stylistName}
            </p>
            <p className="text-xs text-rose-900/50">{profile.lastVisit.date}</p>
          </div>
        )}

        <div>
          <label className="mb-1 block text-sm font-medium">Notes for stylists</label>
          <textarea
            value={profile.notes}
            onChange={(e) => setProfile((p) => ({ ...p, notes: e.target.value }))}
            rows={4}
            className="w-full rounded-xl border border-rose-200 px-4 py-2.5 text-sm"
            placeholder="Hair history, preferences, patch test notes..."
          />
        </div>

        <button
          onClick={save}
          disabled={loading}
          className="w-full rounded-full bg-rose-600 py-3 text-sm font-semibold text-white disabled:opacity-50"
        >
          {saved ? "Saved!" : loading ? "Saving..." : "Save Profile"}
        </button>
      </div>
    </div>
  );
}
