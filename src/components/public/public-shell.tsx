"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { GraduationCap, Lock, Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils/cn";

const PUBLIC_NAV = [
  { label: "Home", href: "/" },
  { label: "Blog", href: "/blog" },
  { label: "About Us", href: "/about" },
  { label: "Help Center", href: "/help-center" },
];

export function PublicShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = React.useState(false);

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#f8faf9] text-slate-900">
      {/* Top Navbar */}
      <header className="sticky top-0 z-40 border-b border-slate-200/90 bg-white/95 backdrop-blur-xs">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-white shadow-xs">
              <GraduationCap className="h-5 w-5" />
            </div>
            <div className="leading-tight">
              <span className="block text-sm font-bold tracking-tight text-slate-900">
                Ceylon Scholar
              </span>
              <span className="block text-[11px] font-medium text-emerald-700">
                A/L Learning Platform
              </span>
            </div>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden items-center gap-1 md:flex">
            {PUBLIC_NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                  isActive(item.href)
                    ? "bg-emerald-50 text-emerald-800"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                )}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <Button asChild variant="outline" size="sm" className="hidden sm:inline-flex">
              <Link href="/login">
                <Lock className="h-3.5 w-3.5" />
                Admin Login
              </Link>
            </Button>
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label="Toggle navigation"
              className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 md:hidden"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Nav */}
        {mobileOpen && (
          <div className="border-t border-slate-200 bg-white px-4 py-3 md:hidden">
            <nav className="flex flex-col gap-1">
              {PUBLIC_NAV.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={cn(
                    "rounded-lg px-3 py-2 text-sm font-medium",
                    isActive(item.href)
                      ? "bg-emerald-50 text-emerald-800"
                      : "text-slate-700 hover:bg-slate-100"
                  )}
                >
                  {item.label}
                </Link>
              ))}
              <Link
                href="/login"
                onClick={() => setMobileOpen(false)}
                className="mt-2 inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-800"
              >
                <Lock className="h-4 w-4 text-primary" />
                Admin Login
              </Link>
            </nav>
          </div>
        )}
      </header>

      <main className="flex-1">{children}</main>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-white">
                  <GraduationCap className="h-4 w-4" />
                </div>
                <span className="text-sm font-bold text-slate-900">
                  Ceylon Scholar
                </span>
              </div>
              <p className="text-xs leading-relaxed text-slate-500">
                Empowering Sri Lankan G.C.E. A/L students with past papers,
                model papers, MCQs with bilingual explanations, and curated
                study notes.
              </p>
            </div>

            <div>
              <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-900">
                Explore
              </h3>
              <ul className="space-y-2 text-xs text-slate-600">
                <li>
                  <Link href="/" className="hover:text-primary">
                    Home
                  </Link>
                </li>
                <li>
                  <Link href="/blog" className="hover:text-primary">
                    Study Blog
                  </Link>
                </li>
                <li>
                  <Link href="/about" className="hover:text-primary">
                    About Us &amp; Contact
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-900">
                Privacy &amp; Help Center
              </h3>
              <ul className="space-y-2 text-xs text-slate-600">
                <li>
                  <Link href="/help-center" className="hover:text-primary">
                    Help Center &amp; Data Safety
                  </Link>
                </li>
                <li>
                  <Link
                    href="/help-center/delete-account"
                    className="hover:text-primary"
                  >
                    Delete Account Request
                  </Link>
                </li>
                <li>
                  <Link
                    href="/help-center/delete-data"
                    className="hover:text-primary"
                  >
                    Delete Specific Data Request
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-900">
                Contact
              </h3>
              <ul className="space-y-2 text-xs text-slate-600">
                <li>support@ceylonscholar.lk</li>
                <li>privacy@ceylonscholar.lk</li>
                <li>Colombo, Sri Lanka</li>
                <li className="pt-1">
                  <Link
                    href="/login"
                    className="font-medium text-primary hover:underline"
                  >
                    Admin Dashboard →
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-8 flex flex-col items-center justify-between gap-2 border-t border-slate-100 pt-6 text-xs text-slate-400 sm:flex-row">
           <p>
  © {new Date("2026-01-01").getFullYear()} Ceylon Scholar. All rights reserved.
</p>
            <p>Built for Sri Lankan Students</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
