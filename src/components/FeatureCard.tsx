import Link from "next/link";

interface FeatureCardProps {
  icon: string;
  title: string;
  description: string;
}

export default function FeatureCard({ icon, title, description }: FeatureCardProps) {
  return (
    <div className="group rounded-2xl border border-rose-100 bg-white p-6 shadow-sm transition-all hover:border-rose-200 hover:shadow-md">
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-rose-50 text-2xl transition-colors group-hover:bg-rose-100">
        {icon}
      </div>
      <h3 className="mb-2 text-lg font-semibold text-rose-950">{title}</h3>
      <p className="text-sm leading-relaxed text-rose-900/60">{description}</p>
    </div>
  );
}

interface StepCardProps {
  step: number;
  title: string;
  description: string;
}

export function StepCard({ step, title, description }: StepCardProps) {
  return (
    <div className="flex flex-col items-center text-center">
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-rose-400 to-pink-500 text-xl font-bold text-white shadow-lg shadow-rose-200">
        {step}
      </div>
      <h3 className="mb-2 text-lg font-semibold text-rose-950">{title}</h3>
      <p className="max-w-xs text-sm leading-relaxed text-rose-900/60">{description}</p>
    </div>
  );
}

export function CTASection() {
  return (
    <section className="mx-auto max-w-4xl rounded-3xl bg-gradient-to-br from-rose-500 to-pink-600 px-8 py-16 text-center shadow-xl shadow-rose-200">
      <h2 className="mb-4 text-3xl font-bold text-white">
        Ready to find your perfect look?
      </h2>
      <p className="mb-8 text-lg text-rose-100">
        Upload a photo, get AI-powered recommendations, and book with top beauty professionals.
      </p>
      <div className="flex flex-col items-center justify-center gap-4 sm:flex-row">
        <Link
          href="/studio"
          className="rounded-full bg-white px-8 py-3 font-semibold text-rose-600 shadow-md transition-all hover:shadow-lg"
        >
          Start Virtual Try-On
        </Link>
        <Link
          href="/salons"
          className="rounded-full border-2 border-white/30 px-8 py-3 font-semibold text-white transition-all hover:bg-white/10"
        >
          Browse Professionals
        </Link>
      </div>
    </section>
  );
}
