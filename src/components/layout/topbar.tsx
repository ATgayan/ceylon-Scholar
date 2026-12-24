"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronRight, Menu, ShieldCheck } from "lucide-react";
import { Badge } from "@/components/ui/card";

const SEGMENT_LABELS: Record<string, string> = {
  dashboard: "Dashboard",
  subjects: "Subjects",
  "past-papers": "Past Papers",
  "model-papers": "Model Papers",
  questions: "Questions",
  notes: "Notes",
  students: "Students",
  media: "Media Library",
  settings: "Settings",
  new: "New",
  edit: "Edit",
};

function formatSegment(seg: string) {
  if (SEGMENT_LABELS[seg]) return SEGMENT_LABELS[seg];
  if (/^[0-9a-f-]{20,}$/i.test(seg)) return "Details";
  return seg
    .split("-")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

export function Topbar({
  onOpenMobileMenu,
  adminName,
  adminEmail,
  adminRole,
}: {
  onOpenMobileMenu: () => void;
  adminName?: string;
  adminEmail?: string;
  adminRole?: string;
}) {
  const pathname = usePathname();
  const segments = pathname.split("/").filter(Boolean);

  const breadcrumbs = segments.map((seg, idx) => ({
    label: formatSegment(seg),
    href: "/" + segments.slice(0, idx + 1).join("/"),
    isLast: idx === segments.length - 1,
  }));

  const initials = (adminName || adminEmail || "CS")
    .split(/[\s.@_-]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("");

  return (
    <header className="sticky top-0 z-20 flex h-16 shrink-0 items-center justify-between border-b border-border bg-white/95 px-4 backdrop-blur-xs sm:px-6">
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
          className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 hover:text-slate-900 lg:hidden"
        >
          <Menu className="h-5 w-5" />
        </button>

        <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-1.5 text-sm">
          {breadcrumbs.map((crumb, idx) => (
            <React.Fragment key={crumb.href}>
              {idx > 0 && (
                <ChevronRight className="h-3.5 w-3.5 shrink-0 text-slate-400" />
              )}
              {crumb.isLast ? (
                <span className="truncate font-semibold text-slate-900">
                  {crumb.label}
                </span>
              ) : (
                <Link
                  href={crumb.href}
                  className="hidden truncate text-slate-500 transition-colors hover:text-slate-900 sm:inline"
                >
                  {crumb.label}
                </Link>
              )}
            </React.Fragment>
          ))}
        </nav>
      </div>

      <div className="flex shrink-0 items-center gap-3">
        {adminRole && (
          <Badge variant="success" className="hidden sm:inline-flex">
            <ShieldCheck className="h-3 w-3" />
            {adminRole === "super_admin" ? "Super Admin" : "Editor"}
          </Badge>
        )}

        <Link
          href="/dashboard/settings"
          className="flex items-center gap-2.5 rounded-lg px-2 py-1 transition-colors hover:bg-slate-100"
        >
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-100 text-xs font-semibold text-emerald-800">
            {initials || "A"}
          </div>
          <div className="hidden text-left leading-tight md:block">
            <p className="max-w-[140px] truncate text-xs font-semibold text-slate-900">
              {adminName || "Administrator"}
            </p>
            <p className="max-w-[140px] truncate text-[11px] text-slate-500">
              {adminEmail || "Not connected"}
            </p>
          </div>
        </Link>
      </div>
    </header>
  );
}
