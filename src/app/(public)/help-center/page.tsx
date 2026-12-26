import Link from "next/link";
import {
  ArrowRight,
  Database,
  KeyRound,
  Lock,
  ShieldCheck,
  Trash2,
  UserX,
} from "lucide-react";
import { Badge, Card, CardContent } from "@/components/ui/card";
import { DataRequestForm } from "@/components/public/data-request-form";

export const metadata = {
  title: "Help Center, Data Collection & Security",
};

const FAQS = [
  {
    q: "How does Ceylon Scholar handle my account login?",
    a: "Ceylon Scholar uses Supabase Authentication with Email/Username and Password. All credentials and API requests are encrypted in transit using HTTPS/TLS.",
  },
  {
    q: "Can I delete my Ceylon Scholar account and all my data?",
    a: "Yes. Use the Account Deletion page or submit a Delete Account request in the form below. Once verified, your account and profile data are permanently deleted.",
  },
  {
    q: "Can I delete specific data without deleting my account?",
    a: "Yes. Select 'Delete Specific Data (Keep My Account)' below or visit our Delete Data page to request removal of profile details, subject preferences, or study history while keeping your login active.",
  },
  {
    q: "How long does a data or account deletion request take?",
    a: "Requests are verified within 7 business days and permanently completed within 30 days.",
  },
];

export default function HelpCenterPage() {
  return (
    <div className="mx-auto max-w-5xl space-y-10 px-4 py-12 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="space-y-3">
        <Badge variant="success" className="gap-1.5">
          <ShieldCheck className="h-3.5 w-3.5" />
          Ceylon Scholar Help Center &amp; Data Safety
        </Badge>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">
          Help Center, Data Collection &amp; Security
        </h1>
        <p className="max-w-3xl text-sm leading-relaxed text-slate-600">
          Manage your privacy preferences, review how <strong>Ceylon Scholar</strong>{" "}
          collects and protects user data, or submit a request to delete your
          account or specific personal data.
        </p>
      </div>

      {/* Quick Action Cards (Google Play Data Safety URLs) */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <Link href="/help-center/delete-account" className="group block">
          <Card className="h-full border-red-200/80 transition-colors group-hover:border-red-300">
            <CardContent className="flex items-start justify-between gap-4 p-6">
              <div className="space-y-1.5">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-red-50 text-red-600">
                  <UserX className="h-5 w-5" />
                </div>
                <h2 className="pt-2 text-base font-semibold text-slate-900">
                  Delete Account &amp; Associated Data
                </h2>
                <p className="text-xs leading-relaxed text-slate-600">
                  Step-by-step instructions and request form to permanently
                  delete your Ceylon Scholar account.
                </p>
              </div>
              <ArrowRight className="h-4 w-4 shrink-0 text-slate-400 group-hover:text-red-600" />
            </CardContent>
          </Card>
        </Link>

        <Link href="/help-center/delete-data" className="group block">
          <Card className="h-full border-amber-200/80 transition-colors group-hover:border-amber-300">
            <CardContent className="flex items-start justify-between gap-4 p-6">
              <div className="space-y-1.5">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-50 text-amber-700">
                  <Trash2 className="h-5 w-5" />
                </div>
                <h2 className="pt-2 text-base font-semibold text-slate-900">
                  Delete Specific Data (Keep Account)
                </h2>
                <p className="text-xs leading-relaxed text-slate-600">
                  Request removal of your profile details, subject selection, or
                  activity data without deleting your account.
                </p>
              </div>
              <ArrowRight className="h-4 w-4 shrink-0 text-slate-400 group-hover:text-amber-700" />
            </CardContent>
          </Card>
        </Link>
      </div>

      {/* Data Collection & Security Disclosure */}
      <Card>
        <CardContent className="space-y-5 p-6">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              Data Collection &amp; Security Practices
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Summary of user data handled by the Ceylon Scholar mobile
              application.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
              <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-900">
                <Lock className="h-4 w-4 text-primary" />
                Encrypted in Transit
              </div>
              <p className="text-xs leading-relaxed text-slate-600">
                <strong>Yes.</strong> All user data transmitted between the
                Ceylon Scholar Flutter app, our web portal, and Supabase is
                encrypted in transit using HTTPS / TLS.
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
              <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-900">
                <KeyRound className="h-4 w-4 text-primary" />
                Account Creation
              </div>
              <p className="text-xs leading-relaxed text-slate-600">
                Supports <strong>Username / Email &amp; Password</strong>{" "}
                authentication managed securely through Supabase Auth.
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
              <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-900">
                <Database className="h-4 w-4 text-primary" />
                Data Types Collected
              </div>
              <p className="text-xs leading-relaxed text-slate-600">
                Email address, username, full name, province, district, selected
                A/L subject, and app study/quiz activity.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Interactive Request Form */}
      <DataRequestForm
        defaultType="support"
        title="Submit a Privacy or Support Request"
        description="Choose whether you want to delete your account, delete specific data, or contact support."
      />

      {/* FAQs */}
      <div className="space-y-4">
        <h2 className="text-lg font-semibold text-slate-900">
          Frequently Asked Questions
        </h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {FAQS.map((item) => (
            <Card key={item.q}>
              <CardContent className="p-5">
                <h3 className="text-sm font-semibold text-slate-900">
                  {item.q}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                  {item.a}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
