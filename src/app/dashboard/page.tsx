import { Suspense } from "react";
import { io } from "next/cache";
import Link from "next/link";
import {
  Activity,
  AlertCircle,
  BookOpen,
  CheckCircle2,
  FileEdit,
  FileQuestion,
  FileText,
  HelpCircle,
  ScrollText,
  Users,
} from "lucide-react";
import { getAuthState } from "@/lib/supabase/auth";
import { getDashboardData } from "@/services/dashboard-service";
import { Badge, Card, CardContent, CardDescription, CardHeader, CardTitle, Skeleton } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/data-display";
import {
  DistributionPieCard,
  QuestionsBySubjectChart,
} from "@/components/dashboard/analytics-charts";
import { formatRelativeTime } from "@/lib/utils/cn";
import { QUESTION_TYPE_LABELS } from "@/lib/utils/constants";

export const metadata = {
  title: "Dashboard Overview",
};

function DashboardSkeleton() {
  return (
    <div className="space-y-6">
      <Skeleton className="h-10 w-64" />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <Skeleton key={i} className="h-28 rounded-xl" />
        ))}
      </div>
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Skeleton className="h-80 rounded-xl lg:col-span-2" />
        <Skeleton className="h-80 rounded-xl" />
      </div>
    </div>
  );
}

async function DashboardContent() {
  await io();
  const auth = await getAuthState();
  if (!auth.isConfigured || !auth.admin) {
    return null;
  }

  let data;
  try {
    data = await getDashboardData();
  } catch (err) {
    return (
      <Card className="border-red-200 bg-red-50/40">
        <CardContent className="flex items-start gap-3 p-6">
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" />
          <div>
            <h2 className="text-sm font-semibold text-slate-900">
              Could not load dashboard statistics
            </h2>
            <p className="mt-1 text-xs text-slate-600">
              {err instanceof Error ? err.message : "Verify your Supabase connection and RLS policies."}
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  const statCards = [
    {
      label: "Total Subjects",
      value: data.stats.totalSubjects,
      icon: BookOpen,
      href: "/dashboard/subjects",
      accent: "bg-emerald-50 text-emerald-700",
    },
    {
      label: "Total Past Papers",
      value: data.stats.totalPastPapers,
      icon: ScrollText,
      href: "/dashboard/past-papers",
      accent: "bg-green-50 text-green-700",
    },
    {
      label: "Total Model Papers",
      value: data.stats.totalModelPapers,
      icon: FileQuestion,
      href: "/dashboard/model-papers",
      accent: "bg-teal-50 text-teal-700",
    },
    {
      label: "Total Questions",
      value: data.stats.totalQuestions,
      icon: HelpCircle,
      href: "/dashboard/questions",
      accent: "bg-emerald-50 text-emerald-800",
    },
    {
      label: "Total Notes",
      value: data.stats.totalNotes,
      icon: FileText,
      href: "/dashboard/notes",
      accent: "bg-sky-50 text-sky-700",
    },
    {
      label: "Published Content",
      value: data.stats.publishedContent,
      icon: CheckCircle2,
      href: "/dashboard/past-papers",
      accent: "bg-green-50 text-green-700",
    },
    {
      label: "Draft Content",
      value: data.stats.draftContent,
      icon: FileEdit,
      href: "/dashboard/notes",
      accent: "bg-amber-50 text-amber-700",
    },
    {
      label: "Registered Students",
      value: data.stats.registeredStudents,
      icon: Users,
      href: "/dashboard/students",
      accent: "bg-indigo-50 text-indigo-700",
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Dashboard Overview"
        description="Real-time summary of Ceylon Scholar educational content and student registrations."
        actions={
          <>
            <Button asChild variant="outline" size="sm">
              <Link href="/dashboard/past-papers">Manage Papers</Link>
            </Button>
            <Button asChild size="sm">
              <Link href="/dashboard/notes/new">New Note</Link>
            </Button>
          </>
        }
      />

      {data.warnings.length > 0 && (
        <div className="rounded-xl border border-amber-200 bg-amber-50/70 px-4 py-3 text-xs text-amber-900">
          {data.warnings.map((w, i) => (
            <p key={i}>{w}</p>
          ))}
        </div>
      )}

      {/* 8 Stat Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {statCards.map((stat) => {
          const Icon = stat.icon;
          return (
            <Link key={stat.label} href={stat.href} className="group block">
              <Card className="transition-colors group-hover:border-emerald-300">
                <CardContent className="flex items-center justify-between p-5">
                  <div className="space-y-1">
                    <p className="text-xs font-medium text-slate-500">
                      {stat.label}
                    </p>
                    <p className="text-2xl font-bold tracking-tight text-slate-900">
                      {stat.value.toLocaleString()}
                    </p>
                  </div>
                  <div
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${stat.accent}`}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                </CardContent>
              </Card>
            </Link>
          );
        })}
      </div>

      {/* Analytics Charts */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <QuestionsBySubjectChart data={data.questionsBySubject} />
        <DistributionPieCard
          title="Past vs Model Papers"
          description="Breakdown of question sets by type"
          data={data.paperTypeBreakdown}
        />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <DistributionPieCard
          title="Published vs Draft"
          description="Papers and notes visibility in the mobile app"
          data={data.publishBreakdown}
        />

        {/* Recent Activity */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Activity className="h-4 w-4 text-primary" />
              Recent Content Activity
            </CardTitle>
            <CardDescription>
              Latest administrative changes logged in Supabase
            </CardDescription>
          </CardHeader>
          <CardContent>
            {data.recentActivities.length === 0 ? (
              <div className="flex h-[220px] items-center justify-center rounded-lg border border-dashed border-slate-200 text-xs text-slate-500">
                No administrative activities logged yet.
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {data.recentActivities.map((act) => (
                  <div
                    key={act.id}
                    className="flex items-start justify-between gap-3 py-2.5 text-sm"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-slate-800">
                        <span className="font-medium capitalize text-emerald-700">
                          {act.action}
                        </span>{" "}
                        <span className="text-slate-500">{act.entity_type}</span>{" "}
                        <span className="font-medium text-slate-900">
                          {act.entity_title}
                        </span>
                      </p>
                      <p className="text-[11px] text-slate-400">
                        by {act.admin_email || "Admin"}
                      </p>
                    </div>
                    <span className="shrink-0 text-[11px] text-slate-400">
                      {formatRelativeTime(act.created_at)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Recently Added Questions & Notes */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0">
            <div>
              <CardTitle>Recently Added Questions</CardTitle>
              <CardDescription>Latest entries across papers</CardDescription>
            </div>
            <Button asChild variant="ghost" size="sm">
              <Link href="/dashboard/questions">View all</Link>
            </Button>
          </CardHeader>
          <CardContent>
            {data.recentQuestions.length === 0 ? (
              <p className="py-8 text-center text-xs text-slate-500">
                No questions added yet.
              </p>
            ) : (
              <div className="divide-y divide-slate-100">
                {data.recentQuestions.map((q) => (
                  <Link
                    key={q.id}
                    href={`/dashboard/questions?paperId=${q.question_set_id}`}
                    className="flex items-start justify-between gap-3 rounded-lg px-2 py-2.5 transition-colors hover:bg-slate-50"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-slate-800">
                        Q{q.question_number}. {q.question_text_en}
                      </p>
                      <p className="mt-0.5 truncate text-xs text-slate-500">
                        {q.subject_code ? `[${q.subject_code}] ` : ""}
                        {q.paper_title}
                      </p>
                    </div>
                    <div className="flex shrink-0 flex-col items-end gap-1">
                      <Badge variant="secondary">
                        {QUESTION_TYPE_LABELS[q.question_type] ?? q.question_type}
                      </Badge>
                      <span className="text-[11px] text-slate-400">
                        {formatRelativeTime(q.created_at)}
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0">
            <div>
              <CardTitle>Recently Added Notes</CardTitle>
              <CardDescription>Latest educational study notes</CardDescription>
            </div>
            <Button asChild variant="ghost" size="sm">
              <Link href="/dashboard/notes">View all</Link>
            </Button>
          </CardHeader>
          <CardContent>
            {data.recentNotes.length === 0 ? (
              <p className="py-8 text-center text-xs text-slate-500">
                No notes created yet.
              </p>
            ) : (
              <div className="divide-y divide-slate-100">
                {data.recentNotes.map((note) => (
                  <Link
                    key={note.id}
                    href={`/dashboard/notes/${note.id}/edit`}
                    className="flex items-start justify-between gap-3 rounded-lg px-2 py-2.5 transition-colors hover:bg-slate-50"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-slate-800">
                        {note.title}
                      </p>
                      <p className="mt-0.5 truncate text-xs text-slate-500">
                        {note.subjects?.name_en ?? "General"}
                      </p>
                    </div>
                    <div className="flex shrink-0 flex-col items-end gap-1">
                      <Badge variant={note.is_published ? "success" : "warning"}>
                        {note.is_published ? "Published" : "Draft"}
                      </Badge>
                      <span className="text-[11px] text-slate-400">
                        {formatRelativeTime(note.created_at)}
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <DashboardContent />
    </Suspense>
  );
}
