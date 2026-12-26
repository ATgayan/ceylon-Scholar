import { BlogList } from "@/components/public/blog-list";

export const metadata = {
  title: "Blog — Study Guides & Exam Tips",
};

export default function BlogPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-8 max-w-2xl">
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">
          Ceylon Scholar Study Blog
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-600">
          Exam strategies, subject revision guides, and tips for Sri Lankan G.C.E.
          A/L students.
        </p>
      </div>

      <BlogList />
    </div>
  );
}
