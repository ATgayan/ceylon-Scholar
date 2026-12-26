"use client";

import * as React from "react";
import { Calendar, Clock, Tag } from "lucide-react";
import { Badge, Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Modal,
  ModalContent,
  ModalDescription,
  ModalFooter,
  ModalHeader,
  ModalTitle,
} from "@/components/ui/overlays";

export interface BlogArticle {
  id: string;
  title: string;
  category: string;
  date: string;
  readTime: string;
  summary: string;
  content: string[];
}

const ARTICLES: BlogArticle[] = [
  {
    id: "al-mcq-strategy",
    title: "How to Score 45+ on G.C.E. A/L Paper I (MCQ)",
    category: "Exam Strategy",
    date: "December 2026",
    readTime: "4 min read",
    summary:
      "Practical time-boxing and elimination techniques for tackling 50 A/L multiple-choice questions under exam pressure.",
    content: [
      "Paper I sets the tone for your entire A/L subject grade. Most students lose marks not because they lack knowledge, but because they spend too long on 3–4 tricky calculation items.",
      "Use a two-pass approach: answer all confident conceptual questions in the first 40 minutes, mark calculation-heavy items, and return to them in the second pass.",
      "In Ceylon Scholar, practice timed past papers by year and review every bilingual explanation immediately after each question to close concept gaps.",
    ],
  },
  {
    id: "python-ict-revision",
    title: "A/L ICT Python Revision: Loops, Lists & Functions",
    category: "ICT",
    date: "December 2026",
    readTime: "5 min read",
    summary:
      "Key syntax patterns and common exam traps for G.C.E. A/L ICT programming questions.",
    content: [
      "Indentation and off-by-one errors in range(start, stop) are the most frequent mistakes in A/L ICT Python questions.",
      "Remember that range(1, 5) generates 1, 2, 3, 4 (stopping before 5), and list indexing always starts at 0.",
      "Review our interactive Python notes inside the Ceylon Scholar app for worked examples with sample inputs and outputs.",
    ],
  },
  {
    id: "physics-units-checklist",
    title: "SI Units & Dimensional Analysis Checklist for A/L Physics",
    category: "Physics",
    date: "November 2026",
    readTime: "3 min read",
    summary:
      "Eliminate careless unit conversion errors and use dimensional checks to verify MCQ formulas in seconds.",
    content: [
      "Whenever an A/L Physics MCQ asks for a derived relationship, check the SI base units (kg, m, s, A, K, mol) of each option before doing full algebra.",
      "Often 2 or 3 distractors can be eliminated purely by dimensional analysis in under 15 seconds.",
    ],
  },
  {
    id: "active-recall-notes",
    title: "Combining Past Papers with Active Recall Study Notes",
    category: "Study Tips",
    date: "November 2026",
    readTime: "4 min read",
    summary:
      "Why pairing short structured notes with immediate past-paper practice beats passive re-reading.",
    content: [
      "Passive re-reading creates an illusion of mastery. Instead, read a concise topic summary, then immediately attempt 10–15 topic-related past paper MCQs.",
      "Use Ceylon Scholar's structured notes alongside Past Papers and Model Papers to turn every study session into active practice.",
    ],
  },
];

export function BlogList() {
  const [selectedCategory, setSelectedCategory] = React.useState("All");
  const [activeArticle, setActiveArticle] = React.useState<BlogArticle | null>(null);

  const categories = ["All", ...Array.from(new Set(ARTICLES.map((a) => a.category)))];
  const filtered =
    selectedCategory === "All"
      ? ARTICLES
      : ARTICLES.filter((a) => a.category === selectedCategory);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-2">
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setSelectedCategory(cat)}
            className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
              selectedCategory === cat
                ? "bg-primary text-white"
                : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        {filtered.map((article) => (
          <Card
            key={article.id}
            className="flex flex-col justify-between transition-colors hover:border-emerald-300"
          >
            <CardContent className="flex flex-1 flex-col justify-between p-6">
              <div>
                <div className="mb-3 flex items-center justify-between gap-2">
                  <Badge variant="default" className="gap-1">
                    <Tag className="h-3 w-3" />
                    {article.category}
                  </Badge>
                  <span className="flex items-center gap-1 text-xs text-slate-400">
                    <Clock className="h-3.5 w-3.5" />
                    {article.readTime}
                  </span>
                </div>
                <h2 className="text-lg font-semibold text-slate-900">
                  {article.title}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  {article.summary}
                </p>
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
                <span className="flex items-center gap-1.5 text-xs text-slate-400">
                  <Calendar className="h-3.5 w-3.5" />
                  {article.date}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setActiveArticle(article)}
                >
                  Read Article
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Modal
        open={Boolean(activeArticle)}
        onOpenChange={(o) => !o && setActiveArticle(null)}
      >
        <ModalContent className="max-w-2xl">
          <ModalHeader>
            <ModalTitle>{activeArticle?.title}</ModalTitle>
            <ModalDescription>
              {activeArticle?.category} · {activeArticle?.date} ·{" "}
              {activeArticle?.readTime}
            </ModalDescription>
          </ModalHeader>
          <div className="space-y-3 text-sm leading-relaxed text-slate-700">
            {activeArticle?.content.map((para, idx) => (
              <p key={idx}>{para}</p>
            ))}
          </div>
          <ModalFooter>
            <Button variant="outline" onClick={() => setActiveArticle(null)}>
              Close
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </div>
  );
}
