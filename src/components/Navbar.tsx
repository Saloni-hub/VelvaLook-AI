import Link from "next/link";

const navLinks = [
  { href: "/", label: "Home" },
  { href: "/studio", label: "Try-On Studio" },
  { href: "/salons", label: "Find Professionals" },
];

export default function Navbar() {
  return (
    <header className="sticky top-0 z-50 border-b border-rose-100/60 bg-white/80 backdrop-blur-md">
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        <Link href="/" className="flex items-center gap-2">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-rose-400 to-pink-600 text-sm font-bold text-white">
            V
          </span>
          <span className="text-xl font-semibold tracking-tight text-rose-950">
            VelvaLook <span className="text-rose-500">AI</span>
          </span>
        </Link>

        <div className="hidden items-center gap-8 md:flex">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-sm font-medium text-rose-900/70 transition-colors hover:text-rose-600"
            >
              {link.label}
            </Link>
          ))}
        </div>

        <Link
          href="/studio"
          className="rounded-full bg-gradient-to-r from-rose-500 to-pink-600 px-5 py-2 text-sm font-medium text-white shadow-md shadow-rose-200 transition-all hover:shadow-lg hover:shadow-rose-300"
        >
          Try a Look
        </Link>
      </nav>
    </header>
  );
}
