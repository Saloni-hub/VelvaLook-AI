import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Navbar from "@/components/Navbar";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "VelvaLook AI — Virtual Beauty Try-On & Salon Booking",
  description:
    "Try hairstyles, makeup, and bridal looks virtually with AI. Reduce decision anxiety and book directly with top beauty professionals.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#fffbf9]">
        <Navbar />
        <main className="flex-1">{children}</main>
        <footer className="border-t border-rose-100 bg-white py-8">
          <div className="mx-auto max-w-6xl px-6 text-center text-sm text-rose-900/40">
            © {new Date().getFullYear()} VelvaLook AI. Beauty, reimagined with AI.
          </div>
        </footer>
      </body>
    </html>
  );
}
