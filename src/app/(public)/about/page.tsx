import Link from "next/link";
import {
  Clock,
  GraduationCap,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export const metadata = {
  title: "About Us & Contact Details",
};

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-5xl space-y-10 px-4 py-12 sm:px-6 lg:px-8">
      {/* Intro */}
      <div className="space-y-4">
        <div className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-800">
          <GraduationCap className="h-4 w-4" />
          About Ceylon Scholar
        </div>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">
          Empowering Sri Lankan Students Through Accessible Revision
        </h1>
        <p className="max-w-3xl text-base leading-relaxed text-slate-600">
          <strong>Ceylon Scholar</strong> is an educational mobile application
          and learning platform built for Sri Lankan G.C.E. Advanced Level (A/L)
          students. We organize past papers, model papers, multiple-choice
          questions with detailed bilingual explanations, and structured study
          notes into one fast, distraction-free mobile experience.
        </p>
      </div>

      {/* Mission Cards */}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
        <Card>
          <CardContent className="p-6">
            <h2 className="text-base font-semibold text-slate-900">
              Bilingual Support
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Questions, options, and explanations support both English and
              Sinhala so students can revise comfortably in their preferred
              medium.
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <h2 className="text-base font-semibold text-slate-900">
              Island-wide Reach
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Built for students across all 25 districts of Sri Lanka—bringing
              quality past paper practice and clear explanations to every phone.
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <h2 className="text-base font-semibold text-slate-900">
              Privacy First
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              We collect only the minimum account and profile data needed to
              personalize subjects, with encrypted transit and transparent data
              deletion controls.
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Contact Details */}
      <Card className="border-emerald-200/80 bg-white">
        <CardContent className="p-6 sm:p-8">
          <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-xl font-semibold text-slate-900">
                Contact Details
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Reach out to the Ceylon Scholar team for student support,
                content feedback, or privacy requests.
              </p>
            </div>
            <Button asChild size="sm">
              <Link href="/help-center">Open Help Center</Link>
            </Button>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="flex items-start gap-3 rounded-xl bg-slate-50 p-4">
              <Mail className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  General &amp; Student Support
                </p>
                <p className="mt-0.5 text-sm font-medium text-slate-900">
                  support@ceylonscholar.lk
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 rounded-xl bg-slate-50 p-4">
              <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Data &amp; Privacy Inquiries
                </p>
                <p className="mt-0.5 text-sm font-medium text-slate-900">
                  privacy@ceylonscholar.lk
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 rounded-xl bg-slate-50 p-4">
              <Phone className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Phone / Support Line
                </p>
                <p className="mt-0.5 text-sm font-medium text-slate-900">
                  +94 11 234 5678
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 rounded-xl bg-slate-50 p-4">
              <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Location
                </p>
                <p className="mt-0.5 text-sm font-medium text-slate-900">
                  Colombo 07, Sri Lanka
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 rounded-xl bg-slate-50 p-4 sm:col-span-2">
              <Clock className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Support Hours
                </p>
                <p className="mt-0.5 text-sm font-medium text-slate-900">
                  Monday – Friday, 9:00 AM – 5:30 PM (IST / UTC+5:30)
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
