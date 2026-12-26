import Link from "next/link";
import { ArrowLeft, CheckCircle2, Clock } from "lucide-react";
import { Badge, Card, CardContent } from "@/components/ui/card";
import { DataRequestForm } from "@/components/public/data-request-form";

export const metadata = {
  title: "Delete Specific Data — Ceylon Scholar",
  description:
    "Request deletion of specific user data in Ceylon Scholar without deleting your account.",
};

export default function DeleteDataPage() {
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
        <Badge variant="warning">Ceylon Scholar — Partial Data Deletion</Badge>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">
          Request Deletion of Specific Data (Keep Your Account)
        </h1>
        <p className="text-sm leading-relaxed text-slate-600">
          <strong>Ceylon Scholar</strong> allows you to request the deletion of
          some or all of your personal or activity data without deleting your
          account.
        </p>
      </div>

      {/* Steps */}
      <Card>
        <CardContent className="space-y-4 p-6">
          <h2 className="text-base font-semibold text-slate-900">
            Steps to Request Specific Data Deletion
          </h2>
          <ol className="list-decimal space-y-2.5 pl-5 text-sm leading-relaxed text-slate-700">
            <li>
              Enter your registered <strong>Ceylon Scholar</strong> email address
              in the form below.
            </li>
            <li>
              Check the specific categories of data you want deleted (such as
              profile details, subject preferences, or quiz/study history).
            </li>
            <li>
              Submit the form, or email{" "}
              <span className="font-medium text-slate-900">
                privacy@ceylonscholar.lk
              </span>{" "}
              with your registered email and the data types you wish to remove.
            </li>
          </ol>
        </CardContent>
      </Card>

      {/* Deleted vs Kept */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <Card className="border-emerald-200">
          <CardContent className="space-y-3 p-6">
            <div className="flex items-center gap-2 text-sm font-semibold text-emerald-900">
              <CheckCircle2 className="h-4 w-4 text-primary" />
              Data Deleted Upon Request
            </div>
            <ul className="list-disc space-y-1.5 pl-5 text-xs leading-relaxed text-slate-600">
              <li>Profile details (full name, province, district)</li>
              <li>Selected A/L subject preferences</li>
              <li>Past paper &amp; MCQ attempt history</li>
              <li>Saved bookmarks and study progress</li>
            </ul>
          </CardContent>
        </Card>

        <Card className="border-slate-200">
          <CardContent className="space-y-3 p-6">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
              <Clock className="h-4 w-4 text-slate-600" />
              Data Kept &amp; Retention Period
            </div>
            <ul className="list-disc space-y-1.5 pl-5 text-xs leading-relaxed text-slate-600">
              <li>
                Your core authentication record (email &amp; user ID) is kept
                so you can continue signing in to <strong>Ceylon Scholar</strong>.
              </li>
              <li>
                Deletion requests are completed within <strong>30 days</strong>;
                request audit logs may be retained for up to{" "}
                <strong>90 days</strong> for security and compliance.
              </li>
            </ul>
          </CardContent>
        </Card>
      </div>

      {/* Embedded Form */}
      <DataRequestForm
        defaultType="delete_data"
        lockType
        title="Submit Partial Data Deletion Request"
        description="Your Ceylon Scholar login will remain active while the selected data is removed."
      />
    </div>
  );
}
