"use client";

import * as React from "react";
import { cn } from "@/lib/utils/cn";
import { Sidebar } from "./sidebar";
import { Topbar } from "./topbar";

export function AdminShell({
  children,
  adminName,
  adminEmail,
  adminRole,
}: {
  children: React.ReactNode;
  adminName?: string;
  adminEmail?: string;
  adminRole?: string;
}) {
  const [collapsed, setCollapsed] = React.useState(false);
  const [mobileOpen, setMobileOpen] = React.useState(false);

  return (
    <div className="min-h-screen bg-background">
      <Sidebar
        collapsed={collapsed}
        onToggleCollapse={() => setCollapsed((prev) => !prev)}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />

      <div
        className={cn(
          "flex min-h-screen flex-col transition-[padding-left] duration-200",
          collapsed ? "lg:pl-[68px]" : "lg:pl-64"
        )}
      >
        <Topbar
          onOpenMobileMenu={() => setMobileOpen(true)}
          adminName={adminName}
          adminEmail={adminEmail}
          adminRole={adminRole}
        />

        <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 py-6 sm:px-6 lg:px-8">
          {children}
        </main>
      </div>
    </div>
  );
}
