import Link from "next/link";
import { ArrowLeft, CheckCircle2, Clock, ShieldAlert } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/card";
import { DataRequestForm } from "@/components/public/data-request-form";

export const metadata = {
  title: "Delete Account — Ceylon Scholar",
  description:
    "Official instructions and request form to delete your Ceylon Scholar account and associated user data.",
};

export default function DeleteAccountPage() {
  return (
    <div className="mx-auto max-w-4xl space-y-8 px-4 py-12 sm:px-6 lg:px-8">
      <Link
        href="/help-center"
        className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to Help Center
      </Link>

      <div className="space-y-3">
        <Badge variant="destructive">Ceylon Scholar — Account Deletion</Badge>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">
          Request Account &amp; Data Deletion for Ceylon Scholar
        </h1>
        <p className="text-sm leading-relaxed text-slate-600">
          This page explains how users of the <strong>Ceylon Scholar</strong>{" "}
          mobile application can request permanent deletion of their account and
          associated personal data.
        </p>
      </div>

      {/* Steps */}
      <Card>
        <CardContent className="space-y-4 p-6">
          <h2 className="text-base font-semibold text-slate-900">
            Steps to Request Account Deletion
          </h2>
          <ol className="list-decimal space-y-2.5 pl-5 text-sm leading-relaxed text-slate-700">
            <li>
              Complete the <strong>Account Deletion Request Form</strong> below
              using the email address (and optional username) registered in your{" "}
              <strong>Ceylon Scholar</strong> app account.
            </li>
            <li>
              Alternatively, send an email to{" "}
              <span className="font-medium text-slate-900">
                privacy@ceylonscholar.lk
              </span>{" "}
              with the subject line{" "}
              <code className="rounded bg-slate-100 px-1.5 py-0.5 text-xs">
                Account Deletion Request — Ceylon Scholar
              </code>
              .
            </li>
            <li>
              Our support team will verify ownership of the account and
              permanently remove your authentication account and associated
              profile data.
            </li>
          </ol>
        </CardContent>
      </Card>

      {/* Data Deleted vs Retained */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <Card className="border-emerald-200">
          <CardContent className="space-y-3 p-6">
            <div className="flex items-center gap-2 text-sm font-semibold text-emerald-900">
              <CheckCircle2 className="h-4 w-4 text-primary" />
              Data Permanently Deleted
            </div>
            <ul className="list-disc space-y-1.5 pl-5 text-xs leading-relaxed text-slate-600">
              <li>Authentication credentials (email address and user ID)</li>
              <li>Student profile (username, full name, province, district)</li>
              <li>Selected subject preferences</li>
              <li>Saved study progress, quiz attempts, and bookmarks</li>
            </ul>
          </CardContent>
        </Card>

        <Card className="border-amber-200">
          <CardContent className="space-y-3 p-6">
            <div className="flex items-center gap-2 text-sm font-semibold text-amber-900">
              <Clock className="h-4 w-4 text-amber-600" />
              Retention Period &amp; Exceptions
            </div>
            <ul className="list-disc space-y-1.5 pl-5 text-xs leading-relaxed text-slate-600">
              <li>
                Deletion requests are processed within{" "}
                <strong>7 business days</strong> and completed within{" "}
                <strong>30 days</strong>.
              </li>
              <li>
                Minimal security/audit logs and deletion request records may be
                retained for up to <strong>90 days</strong> for fraud prevention
                and legal compliance, after which they are permanently purged.
              </li>
            </ul>
          </CardContent>
        </Card>
      </div>

      {/* Embedded Form */}
      <DataRequestForm
        defaultType="delete_account"
        lockType
        title="Submit Account Deletion Request"
        description="Once processed, this action permanently deletes your Ceylon Scholar account and cannot be undone."
      />

      <div className="flex items-start gap-2.5 rounded-xl border border-slate-200 bg-white p-4 text-xs text-slate-600">
        <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-slate-500" />
        <span>
          Want to keep your account and only remove certain data?{" "}
          <Link
            href="/help-center/delete-data"
            className="font-semibold text-primary hover:underline"
          >
            Request partial data deletion instead →
          </Link>
        </span>
      </div>
    </div>
  );
}
