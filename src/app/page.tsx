import Link from "next/link";
import FeatureCard, { StepCard, CTASection } from "@/components/FeatureCard";

export default function Home() {
  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-rose-50 via-pink-50 to-orange-50" />
        <div className="absolute -right-32 -top-32 h-96 w-96 rounded-full bg-rose-200/30 blur-3xl" />
        <div className="absolute -bottom-32 -left-32 h-96 w-96 rounded-full bg-pink-200/30 blur-3xl" />

        <div className="relative mx-auto max-w-6xl px-6 py-24 md:py-32">
          <div className="max-w-2xl">
            <span className="mb-4 inline-block rounded-full bg-rose-100 px-4 py-1.5 text-sm font-medium text-rose-600">
              AI-Powered Beauty Platform
            </span>
            <h1 className="mb-6 text-4xl font-bold leading-tight tracking-tight text-rose-950 md:text-6xl">
              Try your perfect look{" "}
              <span className="bg-gradient-to-r from-rose-500 to-pink-600 bg-clip-text text-transparent">
                before you book
              </span>
            </h1>
            <p className="mb-8 text-lg leading-relaxed text-rose-900/60 md:text-xl">
              VelvaLook AI lets you virtually try hairstyles, makeup, and bridal looks
              using AI — reducing decision anxiety and connecting you directly with
              beauty professionals for a seamless try-and-book experience.
            </p>
            <div className="flex flex-col gap-4 sm:flex-row">
              <Link
                href="/studio"
                className="rounded-full bg-gradient-to-r from-rose-500 to-pink-600 px-8 py-3.5 text-center font-semibold text-white shadow-lg shadow-rose-200 transition-all hover:shadow-xl"
              >
                Start Virtual Try-On
              </Link>
              <Link
                href="/parlors"
                className="rounded-full border border-rose-200 bg-white px-8 py-3.5 text-center font-semibold text-rose-700 transition-all hover:bg-rose-50"
              >
                Browse Partner Parlors
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="mx-auto max-w-6xl px-6 py-20">
        <div className="mb-12 text-center">
          <h2 className="mb-3 text-3xl font-bold text-rose-950">Why VelvaLook AI?</h2>
          <p className="text-rose-900/50">
            Confidence in every choice, powered by artificial intelligence
          </p>
        </div>
        <div className="grid gap-6 md:grid-cols-3">
          <FeatureCard
            icon="🏪"
            title="Parlor Look Books"
            description="Each salon has its own portfolio — try their real hairstyles and bridal looks on your face, not generic AI styles."
          />
          <FeatureCard
            icon="📋"
            title="Stylist Brief"
            description="Your analysis, chosen look, and allergies are sent to the stylist before you arrive — zero surprises."
          />
          <FeatureCard
            icon="👰"
            title="Bridal Packages"
            description="Build trial, mehendi, sangeet, and wedding day packages with cultural styles — South Indian, North Indian, and more."
          />
        </div>
      </section>

      {/* How it works */}
      <section className="bg-gradient-to-b from-rose-50/50 to-transparent py-20">
        <div className="mx-auto max-w-6xl px-6">
          <div className="mb-12 text-center">
            <h2 className="mb-3 text-3xl font-bold text-rose-950">How It Works</h2>
            <p className="text-rose-900/50">Three simple steps to your perfect look</p>
          </div>
          <div className="grid gap-12 md:grid-cols-3">
            <StepCard
              step={1}
              title="Upload Your Photo"
              description="Take or upload a clear photo. Our AI analyzes your features to understand what suits you best."
            />
            <StepCard
              step={2}
              title="Explore AI Looks"
              description="Browse personalized recommendations for hairstyles, makeup, or bridal looks — with AI-generated previews."
            />
            <StepCard
              step={3}
              title="Book & Glow"
              description="Love a look? Book directly with a nearby beauty professional and walk in with confidence."
            />
          </div>
        </div>
      </section>

      {/* Categories preview */}
      <section className="mx-auto max-w-6xl px-6 py-20">
        <div className="mb-12 text-center">
          <h2 className="mb-3 text-3xl font-bold text-rose-950">Explore Categories</h2>
          <p className="text-rose-900/50">Whatever the occasion, we have you covered</p>
        </div>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          {[
            {
              title: "Hairstyles",
              desc: "From bobs to braids, find cuts and styles that frame your face perfectly.",
              emoji: "💇‍♀️",
              href: "/studio?category=hairstyle",
            },
            {
              title: "Makeup",
              desc: "Natural glow to bold glam — discover looks for every mood and event.",
              emoji: "💋",
              href: "/studio?category=makeup",
            },
            {
              title: "Bridal Looks",
              desc: "Your wedding day deserves perfection. Explore timeless and trendy bridal styles.",
              emoji: "👰",
              href: "/studio?category=bridal",
            },
            {
              title: "Hair Color",
              desc: "Try balayage, highlights, and bold colors on your actual hair.",
              emoji: "🎨",
              href: "/studio?category=hair-color",
            },
            {
              title: "Nail Extensions",
              desc: "Preview gel extensions and nail art on your hands.",
              emoji: "💅",
              href: "/studio?category=nails",
            },
          ].map((cat) => (
            <Link
              key={cat.title}
              href={cat.href}
              className="group rounded-2xl border border-rose-100 bg-white p-8 text-center shadow-sm transition-all hover:border-rose-200 hover:shadow-lg"
            >
              <div className="mb-4 text-5xl">{cat.emoji}</div>
              <h3 className="mb-2 text-xl font-semibold text-rose-950 group-hover:text-rose-600">
                {cat.title}
              </h3>
              <p className="text-sm text-rose-900/50">{cat.desc}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="px-6 pb-20">
        <CTASection />
      </section>
    </div>
  );
}
