"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  FileQuestion,
  FileText,
  GraduationCap,
  HelpCircle,
  Image as ImageIcon,
  LayoutDashboard,
  LogOut,
  ScrollText,
  Settings,
  Users,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils/cn";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/controls";
import { signOutAction } from "@/app/actions/auth-actions";

interface NavItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
}

interface NavGroup {
  title: string;
  items: NavItem[];
}

const NAV_GROUPS: NavGroup[] = [
  {
    title: "MAIN",
    items: [
      { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
    ],
  },
  {
    title: "ACADEMIC MANAGEMENT",
    items: [
      { label: "Subjects", href: "/dashboard/subjects", icon: BookOpen },
      { label: "Past Papers", href: "/dashboard/past-papers", icon: ScrollText },
      { label: "Model Papers", href: "/dashboard/model-papers", icon: FileQuestion },
      { label: "Questions", href: "/dashboard/questions", icon: HelpCircle },
      { label: "Notes", href: "/dashboard/notes", icon: FileText },
    ],
  },
  {
    title: "USER MANAGEMENT",
    items: [
      { label: "Students", href: "/dashboard/students", icon: Users },
    ],
  },
  {
    title: "SYSTEM",
    items: [
      { label: "Media Library", href: "/dashboard/media", icon: ImageIcon },
      { label: "Settings", href: "/dashboard/settings", icon: Settings },
    ],
  },
];

export function Sidebar({
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
}: {
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}) {
  const pathname = usePathname();

  const isActive = (href: string) => {
    if (href === "/dashboard") return pathname === "/dashboard";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const content = (isMobileDrawer: boolean) => {
    const isNarrow = !isMobileDrawer && collapsed;
    return (
      <div className="flex h-full flex-col border-r border-border bg-white">
        {/* Brand */}
        <div
          className={cn(
            "flex h-16 shrink-0 items-center border-b border-border px-4",
            isNarrow ? "justify-center px-2" : "justify-between"
          )}
        >
          <Link
            href="/dashboard"
            className="flex items-center gap-2.5 overflow-hidden"
            onClick={onCloseMobile}
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary text-white shadow-xs">
              <GraduationCap className="h-5 w-5" />
            </div>
            {!isNarrow && (
              <div className="min-w-0 leading-tight">
                <p className="truncate text-sm font-semibold text-slate-900">
                  Ceylon Scholar
                </p>
                <p className="truncate text-[11px] font-medium text-emerald-700">
                  Admin Console
                </p>
              </div>
            )}
          </Link>

          {isMobileDrawer && (
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Close navigation menu"
              className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900 lg:hidden"
            >
              <X className="h-5 w-5" />
            </button>
          )}
        </div>

        {/* Navigation Groups */}
        <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-4">
          {NAV_GROUPS.map((group) => (
            <div key={group.title} className="space-y-1">
              {!isNarrow && (
                <p className="px-2.5 pb-1 text-[10px] font-semibold tracking-wider text-slate-400">
                  {group.title}
                </p>
              )}
              {group.items.map((item) => {
                const active = isActive(item.href);
                const Icon = item.icon;
                const linkEl = (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={onCloseMobile}
                    className={cn(
                      "flex items-center gap-3 rounded-lg px-2.5 py-2 text-sm font-medium transition-colors",
                      active
                        ? "bg-emerald-50 text-emerald-800"
                        : "text-slate-600 hover:bg-slate-100 hover:text-slate-900",
                      isNarrow && "justify-center px-2"
                    )}
                  >
                    <Icon
                      className={cn(
                        "h-[18px] w-[18px] shrink-0",
                        active ? "text-primary" : "text-slate-400"
                      )}
                    />
                    {!isNarrow && <span className="truncate">{item.label}</span>}
                  </Link>
                );

                if (isNarrow) {
                  return (
                    <Tooltip key={item.href}>
                      <TooltipTrigger asChild>{linkEl}</TooltipTrigger>
                      <TooltipContent side="right">{item.label}</TooltipContent>
                    </Tooltip>
                  );
                }
                return linkEl;
              })}
            </div>
          ))}
        </nav>

        {/* Footer: Logout & Collapse */}
        <div className="shrink-0 space-y-1 border-t border-border p-3">
          <form action={signOutAction}>
            {isNarrow ? (
              <Tooltip>
                <TooltipTrigger asChild>
                  <button
                    type="submit"
                    className="flex w-full items-center justify-center rounded-lg px-2 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-red-50 hover:text-red-700 cursor-pointer"
                  >
                    <LogOut className="h-[18px] w-[18px]" />
                  </button>
                </TooltipTrigger>
                <TooltipContent side="right">Logout</TooltipContent>
              </Tooltip>
            ) : (
              <button
                type="submit"
                className="flex w-full items-center gap-3 rounded-lg px-2.5 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-red-50 hover:text-red-700 cursor-pointer"
              >
                <LogOut className="h-[18px] w-[18px] text-slate-400" />
                <span>Logout</span>
              </button>
            )}
          </form>

          {!isMobileDrawer && (
            <button
              type="button"
              onClick={onToggleCollapse}
              className={cn(
                "hidden w-full items-center gap-3 rounded-lg px-2.5 py-2 text-xs font-medium text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 lg:flex cursor-pointer",
                isNarrow && "justify-center px-2"
              )}
              aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            >
              {collapsed ? (
                <ChevronRight className="h-4 w-4" />
              ) : (
                <>
                  <ChevronLeft className="h-4 w-4" />
                  <span>Collapse sidebar</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>
    );
  };

  return (
    <>
      {/* Desktop fixed sidebar */}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-30 hidden transition-[width] duration-200 lg:block",
          collapsed ? "w-[68px]" : "w-64"
        )}
      >
        {content(false)}
      </aside>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="fixed inset-0 bg-slate-950/35 backdrop-blur-[1px]"
            onClick={onCloseMobile}
          />
          <aside className="fixed inset-y-0 left-0 z-50 w-64 shadow-xl">
            {content(true)}
          </aside>
        </div>
      )}
    </>
  );
}
