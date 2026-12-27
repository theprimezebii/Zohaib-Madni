import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  Calendar,
  Clock,
  FolderOpen,
  Tag,
  ChevronRight,
  BookOpen,
} from "lucide-react";
import { connectDB } from "@/lib/db/connect";
import { Blog } from "@/lib/models/Blog";
import { MotionFade } from "@/components/public/MotionFade";
import { PageHero, PageDispatch } from "@/components/public/PageShell";
import { BlogContentRenderer } from "@/components/public/BlogContentRenderer";
import { BlogFolderBrowserClient } from "@/components/public/BlogFolderBrowserClient";

export const dynamic = "force-dynamic";

function slugifySegment(raw: string): string {
  return decodeURIComponent(raw)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

function normalizeFolderToSlugPath(folderPath?: string): string {
  if (!folderPath) return "";
  return folderPath
    .split("/")
    .map((s) => slugifySegment(s))
    .filter(Boolean)
    .join("/");
}

function safeCoverUrl(raw?: string): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  const candidate = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  try {
    const parsed = new URL(candidate);
    return parsed.protocol === "http:" || parsed.protocol === "https:"
      ? parsed.toString()
      : null;
  } catch {
    return null;
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string[] }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const segments = slug.map((s) => slugifySegment(s)).filter(Boolean);
  const lastSeg = segments[segments.length - 1] || "";

  await connectDB();
  const post = await Blog.findOne({
    slug: lastSeg,
    published: { $ne: false },
  }).lean();

  if (post) {
    const title = post.seoTitle?.trim() || post.title;
    const description =
      post.seoDescription?.trim() ||
      post.excerpt ||
      "Technical field briefing from ZOLF // NEXUS.";
    const cover = safeCoverUrl(post.coverImage);
    return {
      title,
      description,
      openGraph: {
        images: [{ url: `/api/og?tag=LOG&title=${encodeURIComponent(title)}`, width: 1200, height: 630 }],
        title,
        description,
        type: "article",
      },
      twitter: {
        images: [`/api/og?tag=LOG&title=${encodeURIComponent(title)}`],
        card: cover ? "summary_large_image" : "summary",
        title,
        description,
      },
    };
  }

  return {
    title: `${segments.join(" / ").toUpperCase()} | Blog`,
    description: "Browse nested writeups and technical briefings.",
  };
}

function extractSqNumber(title?: string): number | null {
  if (!title) return null;
  const m = title.match(/\bSQ(\d+)\b/i);
  return m ? Number(m[1]) : null;
}

function getFolderOrderForPath(
  post: { folderOrders?: Record<string, number> | Map<string, number> | null },
  folderKey: string
): number | null {
  if (!folderKey || !post.folderOrders) return null;
  const target = folderKey.toLowerCase();
  if (post.folderOrders instanceof Map) {
    for (const [k, v] of post.folderOrders.entries()) {
      if (String(k).toLowerCase() === target && typeof v === "number" && Number.isFinite(v)) {
        return v;
      }
    }
    return null;
  }
  for (const [k, v] of Object.entries(post.folderOrders)) {
    if (String(k).toLowerCase() === target && typeof v === "number" && Number.isFinite(v)) {
      return v;
    }
  }
  return null;
}

function sortFolderBriefings<
  T extends {
    title?: string;
    folderOrders?: Record<string, number> | Map<string, number> | null;
    publishedAt?: string | Date | null;
    createdAt?: string | Date | null;
  }
>(items: T[], folderKey = ""): T[] {
  return [...items].sort((a, b) => {
    const ordA = getFolderOrderForPath(a, folderKey);
    const ordB = getFolderOrderForPath(b, folderKey);
    if (ordA != null && ordB != null && ordA !== ordB) return ordB - ordA;
    if (ordA != null && ordB == null) return -1;
    if (ordA == null && ordB != null) return 1;

    const sqA = extractSqNumber(a.title);
    const sqB = extractSqNumber(b.title);
    if (sqA != null && sqB != null && sqA !== sqB) return sqB - sqA;

    const tA = new Date(a.publishedAt ?? a.createdAt ?? 0).getTime();
    const tB = new Date(b.publishedAt ?? b.createdAt ?? 0).getTime();
    if (tA !== tB) return tB - tA;

    return String(a.title ?? "").localeCompare(String(b.title ?? ""));
  });
}

function sortChildFolders<T extends { label: string; slug: string }>(folders: T[]): T[] {
  const preferred = new Map<string, number>([
    ["side-quests", 1],
    ["advent-of-cyber-2026", 2],
    ["tryhackme", 3],
    ["hack-the-box", 4],
  ]);

  return [...folders].sort((a, b) => {
    const rankA = preferred.get(a.slug.toLowerCase()) ?? Number.MAX_SAFE_INTEGER;
    const rankB = preferred.get(b.slug.toLowerCase()) ?? Number.MAX_SAFE_INTEGER;
    if (rankA !== rankB) return rankA - rankB;

    const numA = a.label.match(/(\d+)/);
    const numB = b.label.match(/(\d+)/);
    if (numA && numB && numA[1] !== numB[1]) {
      return Number(numA[1]) - Number(numB[1]);
    }

    return a.label.localeCompare(b.label);
  });
}

export default async function BlogCatchAllPage({
  params,
}: {
  params: Promise<{ slug: string[] }>;
}) {
  const { slug } = await params;
  const segments = slug.map((s) => slugifySegment(s)).filter(Boolean);
  if (segments.length === 0) notFound();

  const currentPath = segments.join("/");
  const lastSeg = segments[segments.length - 1];
  const parentPath = segments.slice(0, -1).join("/");

  await connectDB();

  // 1. Exact blog post read page — NO PageHero, NO toolbar (unchanged)
  const exactPost = await Blog.findOne({
    slug: lastSeg,
    published: { $ne: false },
  }).lean();

  if (exactPost) {
    const postFolderSlug = normalizeFolderToSlugPath(exactPost.folderPath);
    if (postFolderSlug === parentPath || (!postFolderSlug && parentPath === "")) {
      const tags = Array.isArray(exactPost.tags) ? exactPost.tags : [];
      const rawParts = (exactPost.folderPath || "")
        .split("/")
        .map((s) => s.trim())
        .filter(Boolean);
      const dateSource =
        exactPost.publishedAt || (exactPost as { createdAt?: Date }).createdAt;
      const formattedDate = dateSource
        ? new Date(dateSource).toISOString().slice(0, 10)
        : "ARCHIVE";
      const backHref = parentPath ? `/blog/${parentPath}` : "/blog";
      const cover = safeCoverUrl(exactPost.coverImage);

      const jsonLd = {
        "@context": "https://schema.org",
        "@type": "BlogPosting",
        headline: exactPost.title,
        description: exactPost.excerpt,
        datePublished: formattedDate,
        ...(cover ? { image: cover } : {}),
        author: { "@type": "Person", name: "Zohaib Madni" },
      };

      return (
        <div className="space-y-6 sm:space-y-8">
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
          />

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2 font-mono text-[10px] font-bold uppercase tracking-widest text-slate-500 dark:text-slate-400">
              <Link href="/blog" className="hover:text-[var(--zolf-accent)]">
                Blog
              </Link>
              {segments.slice(0, -1).map((seg, idx) => {
                const href = `/blog/${segments.slice(0, idx + 1).join("/")}`;
                const label = rawParts[idx] || seg.replace(/-/g, " ");
                return (
                  <span key={href} className="inline-flex items-center gap-2">
                    <ChevronRight className="h-3 w-3 text-[var(--zolf-accent)]" />
                    <Link href={href} className="hover:text-[var(--zolf-accent)]">
                      {label}
                    </Link>
                  </span>
                );
              })}
              <span className="inline-flex items-center gap-2 text-[var(--zolf-accent)]">
                <ChevronRight className="h-3 w-3" />
                <span>{exactPost.title}</span>
              </span>
            </div>

            <Link
              href={backHref}
              className="inline-flex items-center gap-1.5 border border-slate-300 bg-white px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-widest text-slate-700 transition hover:border-[var(--zolf-accent)] hover:text-[var(--zolf-accent)] dark:border-slate-700 dark:bg-[#111827] dark:text-slate-200"
            >
              <ArrowLeft className="h-3 w-3" />
              Back
            </Link>
          </div>

          <MotionFade>
            <header className="overflow-hidden border-2 border-[#0f172a] bg-white shadow-[8px_8px_0_var(--zolf-accent)] dark:border-slate-700 dark:bg-[#111827]">
              <div className="grid gap-0 lg:grid-cols-12">
                <div className={`flex flex-col justify-between p-6 sm:p-8 ${cover ? "lg:col-span-7" : "lg:col-span-12"}`}>
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-center gap-3 font-mono text-[10px] font-bold uppercase tracking-widest">
                      <span className="bg-[var(--zolf-accent)] px-2.5 py-0.5 text-white">
                        {exactPost.category || "BRIEFING"}
                      </span>
                      <span className="inline-flex items-center gap-1 text-slate-500 dark:text-slate-400">
                        <Calendar className="h-3.5 w-3.5 text-[var(--zolf-accent)]" />
                        {formattedDate}
                      </span>
                      <span className="inline-flex items-center gap-1 text-slate-500 dark:text-slate-400">
                        <Clock className="h-3.5 w-3.5 text-[var(--zolf-accent)]" />
                        {exactPost.readTime || "4 min read"}
                      </span>
                    </div>

                    <h1 className="text-3xl font-black leading-tight tracking-tight text-[#0f172a] dark:text-white sm:text-4xl">
                      {exactPost.title}
                    </h1>

                    {exactPost.excerpt && (
                      <p className="border-l-4 border-[var(--zolf-accent)] pl-4 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                        {exactPost.excerpt}
                      </p>
                    )}
                  </div>

                  {tags.length > 0 && (
                    <div className="mt-6 flex flex-wrap items-center gap-2 border-t border-slate-200 pt-4 dark:border-slate-700">
                      <Tag className="h-3.5 w-3.5 text-[var(--zolf-accent)]" />
                      {tags.map((tag) => (
                        <span
                          key={tag}
                          className="border border-slate-300 bg-slate-50 px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase text-[#0f172a] dark:border-slate-700 dark:bg-[#0b1120] dark:text-slate-200"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                {cover && (
                  <div className="flex flex-col justify-between gap-3 border-t-2 border-[#0f172a] bg-[#0b1120] p-4 sm:p-5 lg:col-span-5 lg:border-l-2 lg:border-t-0">
                    <div className="flex flex-1 items-center justify-center">
                      <div className="w-full overflow-hidden border border-slate-700/80 bg-[#05080f]">
                        <img
                          src={cover}
                          alt={exactPost.title}
                          className="block h-auto w-full"
                        />
                      </div>
                    </div>
                    <div className="flex items-center justify-between border-t border-slate-800 pt-2.5 font-mono text-[9px] font-bold uppercase tracking-widest text-slate-400">
                      <span className="inline-flex items-center gap-1 text-slate-200">
                        <BookOpen className="h-3 w-3 text-[var(--zolf-accent)]" />
                        Field Briefing
                      </span>
                      <span>ZOLF // NEXUS</span>
                    </div>
                  </div>
                )}
              </div>
            </header>
          </MotionFade>

          <MotionFade delay={0.05}>
            <div className="flex items-center gap-3 pt-1 sm:pt-2"><span className="h-[2px] w-8 bg-[var(--zolf-accent)]" /><span className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">Dispatch Content</span><span className="h-px flex-1 bg-slate-200 dark:bg-slate-800" /></div>
            <article className="w-full border-2 border-[#0f172a] bg-white p-5 dark:border-slate-700 dark:bg-[#111827] sm:p-8 lg:p-10">
              <BlogContentRenderer content={exactPost.content} />
            </article>
          </MotionFade>
        </div>
      );
    }
  }

  // 2. Folder Page at ANY depth — PageHero + breadcrumb below + persistent IndexToolbar + sort toggle
  const allPosts = await Blog.find({ published: { $ne: false } })
    .select('-content')
    .sort({ publishedAt: -1, createdAt: -1 })
    .lean();

  const rawDirectPosts = allPosts.filter(
    (p) => normalizeFolderToSlugPath(p.folderPath) === currentPath
  );
  const directPosts = sortFolderBriefings(rawDirectPosts, currentPath);

  const childFolderMap = new Map<
    string,
    { label: string; slug: string; count: number }
  >();
  let displayLabels: string[] = segments.map((s) => s.replace(/-/g, " "));

  for (const p of allPosts) {
    const fSlug = normalizeFolderToSlugPath(p.folderPath);
    const rawParts = (p.folderPath || "")
      .split("/")
      .map((s) => s.trim())
      .filter(Boolean);

    if (fSlug === currentPath || fSlug.startsWith(`${currentPath}/`)) {
      displayLabels = segments.map(
        (seg, idx) => rawParts[idx] || seg.replace(/-/g, " ")
      );
    }

    if (!fSlug.startsWith(`${currentPath}/`)) continue;
    const remainder = fSlug.slice(currentPath.length + 1).split("/");
    const nextSeg = remainder[0];
    if (!nextSeg) continue;
    const label = rawParts[segments.length] || nextSeg;
    const existing = childFolderMap.get(nextSeg);
    if (existing) {
      existing.count += 1;
    } else {
      childFolderMap.set(nextSeg, { label, slug: nextSeg, count: 1 });
    }
  }

  const childFolders = sortChildFolders(Array.from(childFolderMap.values()));
  if (directPosts.length === 0 && childFolders.length === 0) {
    notFound();
  }

  const currentFolderTitle = displayLabels[displayLabels.length - 1];
  const nestedCount = childFolders.reduce((sum, f) => sum + f.count, 0);

  return (
    <div className="space-y-10">
      <PageHero
        eyebrow="KNOWLEDGE BASE // BRIEFINGS"
        statusText="INDEX ACTIVE"
        title={currentFolderTitle}
        subtitle={`Directory // ${displayLabels.join(" / ")}`}
        description="Structured technical archive organized by folders and nested writeup collections. Click any folder to drill into its subcategories and posts."
        aside={
          <>
            <span className="inline-flex items-center gap-2">
              <FolderOpen className="h-3.5 w-3.5 text-[var(--zolf-accent)]" />
              Folders: Nested Directory Tree
            </span>
            <span className="inline-flex items-center gap-2">
              <BookOpen className="h-3.5 w-3.5 text-[var(--zolf-accent)]" />
              Scope: Direct Posts Only Per Level
            </span>
          </>
        }
        stats={[
          { label: "DIRECT POSTS", value: String(directPosts.length).padStart(2, "0") },
          {
            label: "SUBFOLDERS",
            value: String(childFolders.length).padStart(2, "0"),
            accent: true,
          },
          { label: "NESTED TOTAL", value: String(nestedCount + directPosts.length).padStart(2, "0") },
        ]}
      />

      <MotionFade delay={0.05}>
        <BlogFolderBrowserClient
          currentPath={currentPath}
          breadcrumbs={segments.map((seg, idx) => ({
            label: displayLabels[idx] || seg.replace(/-/g, " "),
            href: `/blog/${segments.slice(0, idx + 1).join("/")}`,
            isLast: idx === segments.length - 1,
          }))}
          folders={childFolders}
          posts={directPosts.map((post) => ({
            id: String(post._id),
            slug: post.slug,
            title: post.title,
            excerpt: post.excerpt || "",
            category: post.category || "GENERAL",
            readTime: post.readTime || "4 min read",
            coverImage: safeCoverUrl(post.coverImage),
            tags: Array.isArray(post.tags) ? post.tags.slice(0, 3) : [],
            folderOrder: getFolderOrderForPath(post, currentPath),
            sqNumber: extractSqNumber(post.title),
            publishedAtMs: new Date(
              post.publishedAt ?? (post as { createdAt?: Date }).createdAt ?? 0
            ).getTime(),
          }))}
        />
      </MotionFade>

      <PageDispatch
        primaryLabel="Projects"
        primaryHref="/projects"
        secondaryLabel="Gallery"
        secondaryHref="/gallery"
      />
    </div>
  );
}

// Dynamic OG helper for /api/og
export function buildBlogOgUrl(slugParts?: string[]) {
  const title = decodeURIComponent((slugParts ?? []).join(" / ")).replace(/[-_]+/g, " ") || "Dispatch";
  const params = new URLSearchParams({ tag: "LOG", title, subtitle: "Zohaib Madni · Technical Notes" });
  return `/api/og?${params.toString()}`;
}






