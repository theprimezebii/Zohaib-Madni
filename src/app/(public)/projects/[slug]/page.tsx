import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ExternalLink, GitBranch, Layers, ShieldCheck } from "lucide-react";
import { connectDB } from "@/lib/db/connect";
import { Project } from "@/lib/models/Project";
import { MotionFade } from "@/components/public/MotionFade";

export const dynamic = "force-dynamic";

function safeUrl(raw?: string): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  const candidate = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  try {
    const parsed = new URL(candidate);
    return parsed.protocol === "http:" || parsed.protocol === "https:" ? parsed.toString() : null;
  } catch {
    return null;
  }
}


export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  await connectDB();

  const project = await Project.findOne({ slug: slug.toLowerCase().trim() }).lean();
  if (!project) {
    return {
      title: "Project Not Found",
      description: "The requested project record could not be found.",
    };
  }

  const title = project.title;
  const description = project.summary || project.description?.slice(0, 160) || "Deployed engineering and security project.";
  const cover = safeUrl(project.coverImage);

  return {
    title,
    description,
    openGraph: {
      images: [{ url: `/api/og?tag=PROJECT&title=${encodeURIComponent(title)}`, width: 1200, height: 630 }],
title,
      description,
      type: "website",
      ...(cover ? {
} : {}),
    },
    twitter: {
      images: [`/api/og?tag=PROJECT&title=${encodeURIComponent(title)}`],
      card: cover ? "summary_large_image" : "summary",
      title,
      description,
      ...(cover ? {
} : {}),
    },
  };
}

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  await connectDB();

  const project = await Project.findOne({ slug: slug.toLowerCase().trim() }).lean();
  if (!project) notFound();

  const stack = Array.isArray(project.techStack)
    ? project.techStack
    : Array.isArray((project as { stack?: string[] }).stack)
      ? (project as { stack?: string[] }).stack || []
      : [];

  const liveHref = safeUrl(project.liveUrl);
  const repoHref = safeUrl(project.repoUrl);

  return (
    <div className="space-y-8">
      <Link
        href="/projects"
        className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-widest text-slate-500 transition hover:text-[#0f172a] dark:text-slate-400 dark:hover:text-white"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to Projects Index
      </Link>

      <MotionFade>
        <article className="space-y-6 border-2 border-[#0f172a] bg-white p-6 shadow-[8px_8px_0_var(--zolf-accent)] dark:border-slate-700 dark:bg-[#111827] sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4 dark:border-slate-700">
            <div className="flex flex-wrap items-center gap-2 font-mono text-[10px] font-bold uppercase tracking-widest">
              <span className="bg-[var(--zolf-accent)] px-2 py-0.5 text-white">
                {project.category || "SYSTEM"}
              </span>
              <span className="bg-slate-100 px-2 py-0.5 text-[#0f172a] dark:bg-slate-800 dark:text-slate-200">
                {project.status || "Live"}
              </span>
              {project.featured && (
                <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  FEATURED
                </span>
              )}
            </div>
            <span className="font-mono text-[10px] uppercase text-slate-500 dark:text-slate-400">
              SLUG // {project.slug}
            </span>
          </div>

          <div className="space-y-3">
            <h1 className="text-3xl font-black uppercase tracking-tight text-[#0f172a] dark:text-white sm:text-4xl">
              {project.title}
            </h1>
            <p className="text-base leading-relaxed text-slate-700 dark:text-slate-300">
              {project.summary}
            </p>
          </div>

          {stack.length > 0 && (
            <div className="space-y-2 border-t border-slate-200 pt-5 dark:border-slate-700">
              <p className="inline-flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-widest text-slate-500 dark:text-slate-400">
                <Layers className="h-3.5 w-3.5 text-[var(--zolf-accent)]" />
                Tech Stack
              </p>
              <div className="flex flex-wrap gap-2">
                {stack.map((tech) => (
                  <span
                    key={tech}
                    className="border border-slate-300 bg-slate-50 px-2.5 py-1 font-mono text-[11px] font-semibold text-[#0f172a] dark:border-slate-700 dark:bg-[#0b1120] dark:text-slate-200"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>
          )}

          {project.description && (
            <div className="space-y-2 border-t border-slate-200 pt-5 dark:border-slate-700">
              <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-[var(--zolf-accent)]">
                Architecture &amp; Notes
              </p>
              <div className="whitespace-pre-wrap text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                {project.description}
              </div>
            </div>
          )}

          {(liveHref || repoHref) && (
            <div className="flex flex-wrap gap-3 border-t border-slate-200 pt-5 dark:border-slate-700">
              {liveHref && (
                <a
                  href={liveHref}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 border-2 border-[#0f172a] bg-[var(--zolf-accent)] px-4 py-2 font-mono text-xs font-bold uppercase text-white transition hover:bg-[#0f172a] dark:border-slate-600"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  Open Live Deployment
                </a>
              )}
              {repoHref && (
                <a
                  href={repoHref}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 border-2 border-[#0f172a] bg-slate-50 px-4 py-2 font-mono text-xs font-bold uppercase text-[#0f172a] transition hover:border-[var(--zolf-accent)] dark:border-slate-700 dark:bg-[#0b1120] dark:text-white"
                >
                  <GitBranch className="h-3.5 w-3.5 text-[var(--zolf-accent)]" />
                  Source Repository
                </a>
              )}
            </div>
          )}
        </article>
      </MotionFade>
    </div>
  );
}

