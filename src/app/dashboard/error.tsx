"use client";

import * as React from "react";
import { AlertTriangle, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export default function DashboardError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <Card className="mx-auto my-10 max-w-2xl border-red-200 bg-red-50/40">
      <CardContent className="space-y-4 p-6">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-red-100 text-red-700">
            <AlertTriangle className="h-5 w-5" />
          </div>
          <div className="min-w-0 space-y-1">
            <h2 className="text-base font-semibold text-slate-900">
              Unable to load this page
            </h2>
            <p className="break-words text-sm text-red-700">
              {error.message || "An unexpected database or server error occurred."}
            </p>
            {error.digest && (
              <p className="font-mono text-[11px] text-slate-500">
                Digest: {error.digest}
              </p>
            )}
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => reset()}>
            <RotateCcw className="h-3.5 w-3.5" />
            Try Again
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
