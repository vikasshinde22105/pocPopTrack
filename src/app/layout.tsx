import type { Metadata } from "next";
import { Inter } from "next/font/google";
import Link from "next/link";
import { Building2 } from "lucide-react";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: "PropTrack — Real Estate Price Tracker",
  description:
    "Track property prices, compare societies, and explore real estate trends across cities.",
};

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/compare", label: "Compare" },
  { href: "/areas", label: "Areas" },
  { href: "/calculator", label: "Calculator" },
];

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="min-h-screen flex flex-col font-[family-name:var(--font-inter)]">
        <header className="sticky top-0 z-50 bg-[#0f172a] text-white shadow-lg">
          <div className="mx-auto max-w-7xl flex items-center justify-between px-4 sm:px-6 lg:px-8 h-16">
            <Link href="/" className="flex items-center gap-2.5 group">
              <div className="flex items-center justify-center w-9 h-9 rounded-lg bg-teal-500/20 group-hover:bg-teal-500/30 transition-colors">
                <Building2 className="h-5 w-5 text-teal-400" />
              </div>
              <span className="text-xl font-bold tracking-tight">
                Prop<span className="text-teal-400">Track</span>
              </span>
            </Link>

            <nav className="flex items-center gap-1">
              {NAV_LINKS.map(({ href, label }) => (
                <Link
                  key={href}
                  href={href}
                  className="px-3 py-2 text-sm font-medium text-slate-300 rounded-md hover:text-white hover:bg-white/10 transition-colors"
                >
                  {label}
                </Link>
              ))}
            </nav>
          </div>
        </header>

        <main className="flex-1">{children}</main>

        <footer className="bg-[#0f172a] text-slate-400 mt-auto">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <Building2 className="h-4 w-4 text-teal-500" />
                <span className="text-sm font-semibold text-slate-300">
                  PropTrack
                </span>
              </div>
              <p className="text-sm">
                &copy; {new Date().getFullYear()} PropTrack. All rights
                reserved.
              </p>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
