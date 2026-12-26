import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  FileQuestion,
  FileText,
  LifeBuoy,
  ScrollText,
  ShieldCheck,
  Smartphone,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge, Card, CardContent } from "@/components/ui/card";

export const metadata = {
  title: "Ceylon Scholar — Sri Lankan A/L Past Papers, MCQs & Study Notes",
};

const FEATURES = [
  {
    icon: ScrollText,
    title: "A/L Past Papers",
    description:
      "Access organized G.C.E. Advanced Level past papers by subject and examination year.",
  },
  {
    icon: FileQuestion,
    title: "Model Papers",
    description:
      "Practice with exam-targeted model papers crafted to sharpen speed and accuracy.",
  },
  {
    icon: CheckCircle2,
    title: "MCQs & Explanations",
    description:
      "Instant answer verification with clear English and Sinhala explanations for every question.",
  },
  {
    icon: FileText,
    title: "Structured Study Notes",
    description:
      "Visual, easy-to-revise subject notes with diagrams, formulas, and quick summaries.",
  },
];

export default function HomePage() {
  return (
    <div>
      {/* Hero */}
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <Badge className="mb-4 px-3 py-1 text-xs">
              Built for Sri Lankan A/L Students
            </Badge>
            <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-5xl">
              Master Your A/L Exams with{" "}
              <span className="text-primary">Ceylon Scholar</span>
            </h1>
            <p className="mt-4 text-base leading-relaxed text-slate-600 sm:text-lg">
              A focused mobile learning companion offering G.C.E. A/L past papers,
              model papers, interactive MCQs with bilingual explanations, and
              concise study notes.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <Button asChild size="lg">
                <Link href="/blog">
                  Explore Study Blog
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button asChild variant="outline" size="lg">
                <Link href="/help-center">
                  <LifeBuoy className="h-4 w-4" />
                  Help Center &amp; Privacy
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="mb-10 text-center">
          <h2 className="text-2xl font-semibold tracking-tight text-slate-900">
            Everything You Need to Revise Smarter
          </h2>
          <p className="mt-2 text-sm text-slate-500">
            Designed for English and Sinhala medium students across all nine
            provinces of Sri Lanka.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map((f) => {
            const Icon = f.icon;
            return (
              <Card key={f.title}>
                <CardContent className="p-6">
                  <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-primary">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="text-base font-semibold text-slate-900">
                    {f.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                    {f.description}
                  </p>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </section>

      {/* Trust & Mobile App Banner */}
      <section className="border-t border-slate-200 bg-white">
        <div className="mx-auto grid max-w-6xl grid-cols-1 gap-6 px-4 py-14 sm:px-6 lg:grid-cols-2 lg:px-8">
          <Card className="border-emerald-200/80 bg-emerald-50/40">
            <CardContent className="flex items-start gap-4 p-6">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary text-white">
                <Smartphone className="h-5 w-5" />
              </div>
              <div className="space-y-2">
                <h3 className="text-base font-semibold text-slate-900">
                  Ceylon Scholar Mobile App
                </h3>
                <p className="text-sm leading-relaxed text-slate-600">
                  Practice anywhere on Android with real-time synchronized past
                  papers, subject notes, and instant MCQ scoring.
                </p>
                <Link
                  href="/about"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
                >
                  Learn more about us →
                </Link>
              </div>
            </CardContent>
          </Card>

          <Card className="border-slate-200">
            <CardContent className="flex items-start gap-4 p-6">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-slate-900 text-white">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <div className="space-y-2">
                <h3 className="text-base font-semibold text-slate-900">
                  Transparent Data &amp; Privacy Controls
                </h3>
                <p className="text-sm leading-relaxed text-slate-600">
                  All user data is encrypted in transit. Students can request
                  account deletion or partial data removal anytime via our Help
                  Center.
                </p>
                <div className="flex flex-wrap gap-3 pt-0.5 text-xs font-semibold">
                  <Link
                    href="/help-center"
                    className="text-primary hover:underline"
                  >
                    Data Safety Overview →
                  </Link>
                  <Link
                    href="/help-center/delete-account"
                    className="text-slate-600 hover:text-slate-900 hover:underline"
                  >
                    Delete Account →
                  </Link>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Admin Quick Link Strip */}
      <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-6 sm:flex-row">
          <div className="flex items-center gap-3">
            <BookOpen className="h-5 w-5 text-primary" />
            <div>
              <p className="text-sm font-semibold text-slate-900">
                Content Administrator?
              </p>
              <p className="text-xs text-slate-500">
                Sign in to manage subjects, past papers, model papers, questions,
                and notes.
              </p>
            </div>
          </div>
          <Button asChild variant="outline" size="sm">
            <Link href="/login">Go to Admin Login</Link>
          </Button>
        </div>
      </section>
    </div>
  );
}
