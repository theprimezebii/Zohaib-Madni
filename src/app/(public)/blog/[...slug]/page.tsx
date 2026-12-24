import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowUpRight,
  Calendar,
  Clock,
  FolderOpen,
  Tag,
  ChevronRight,
  FileText,
  BookOpen,
} from "lucide-react";
import { connectDB } from "@/lib/db/connect";
import { Blog } from "@/lib/models/Blog";
import { MotionFade } from "@/components/public/MotionFade";
import { BlogContentRenderer } from "@/components/public/BlogContentRenderer";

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
        ...(cover ? {
} : {}),
      },
      twitter: {
        images: [`/api/og?tag=LOG&title=${encodeURIComponent(title)}`],
        card: cover ? "summary_large_image" : "summary",
        title,
        description,
        ...(cover ? {
} : {}),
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

  // 1. Check if this URL is an exact blog post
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

          {/* Clickable Breadcrumbs + Back */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2 font-mono text-[10px] font-bold uppercase tracking-widest text-slate-500 dark:text-slate-400">
              <Link href="/blog" className="hover:text-[#ff4d00]">
                Blog
              </Link>
              {segments.slice(0, -1).map((seg, idx) => {
                const href = `/blog/${segments.slice(0, idx + 1).join("/")}`;
                const label = rawParts[idx] || seg.replace(/-/g, " ");
                return (
                  <span key={href} className="inline-flex items-center gap-2">
                    <ChevronRight className="h-3 w-3 text-[#ff4d00]" />
                    <Link href={href} className="hover:text-[#ff4d00]">
                      {label}
                    </Link>
                  </span>
                );
              })}
              <span className="inline-flex items-center gap-2 text-[#ff4d00]">
                <ChevronRight className="h-3 w-3" />
                <span>{exactPost.title}</span>
              </span>
            </div>

            <Link
              href={backHref}
              className="inline-flex items-center gap-1.5 border border-slate-300 bg-white px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-widest text-slate-700 transition hover:border-[#ff4d00] hover:text-[#ff4d00] dark:border-slate-700 dark:bg-[#111827] dark:text-slate-200"
            >
              <ArrowLeft className="h-3 w-3" />
              Back
            </Link>
          </div>

          {/* Dedicated Article Hero built from post data */}
          <MotionFade>
            <header className="overflow-hidden border-2 border-[#0f172a] bg-white shadow-[8px_8px_0_#ff4d00] dark:border-slate-700 dark:bg-[#111827]">
              <div className="grid gap-0 lg:grid-cols-12">
                <div className={`flex flex-col justify-between p-6 sm:p-8 ${cover ? "lg:col-span-7" : "lg:col-span-12"}`}>
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-center gap-3 font-mono text-[10px] font-bold uppercase tracking-widest">
                      <span className="bg-[#ff4d00] px-2.5 py-0.5 text-white">
                        {exactPost.category || "BRIEFING"}
                      </span>
                      <span className="inline-flex items-center gap-1 text-slate-500 dark:text-slate-400">
                        <Calendar className="h-3.5 w-3.5 text-[#ff4d00]" />
                        {formattedDate}
                      </span>
                      <span className="inline-flex items-center gap-1 text-slate-500 dark:text-slate-400">
                        <Clock className="h-3.5 w-3.5 text-[#ff4d00]" />
                        {exactPost.readTime || "4 min read"}
                      </span>
                    </div>

                    <h1 className="text-3xl font-black leading-tight tracking-tight text-[#0f172a] dark:text-white sm:text-4xl">
                      {exactPost.title}
                    </h1>

                    {exactPost.excerpt && (
                      <p className="border-l-4 border-[#ff4d00] pl-4 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                        {exactPost.excerpt}
                      </p>
                    )}
                  </div>

                  {tags.length > 0 && (
                    <div className="mt-6 flex flex-wrap items-center gap-2 border-t border-slate-200 pt-4 dark:border-slate-700">
                      <Tag className="h-3.5 w-3.5 text-[#ff4d00]" />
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
                  <div className="relative min-h-[240px] border-t-2 border-[#0f172a] bg-slate-100 dark:border-slate-700 dark:bg-[#0b1120] lg:col-span-5 lg:border-l-2 lg:border-t-0">
                    <img
                      src={cover}
                      alt={exactPost.title}
                      className="h-full w-full object-cover"
                    />
                    <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-center justify-between bg-gradient-to-t from-black/75 via-black/30 to-transparent px-4 py-3 font-mono text-[9px] font-bold uppercase tracking-widest text-white">
                      <span className="inline-flex items-center gap-1">
                        <BookOpen className="h-3 w-3 text-[#ff4d00]" />
                        Field Briefing
                      </span>
                      <span>ZOLF // NEXUS</span>
                    </div>
                  </div>
                )}
              </div>
            </header>
          </MotionFade>

          {/* Main Reading Container */}
          <MotionFade delay={0.05}>
            <div className="flex items-center gap-3 pt-1 sm:pt-2"><span className="h-[2px] w-8 bg-[#ff4d00]" /><span className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">Dispatch Content</span><span className="h-px flex-1 bg-slate-200 dark:bg-slate-800" /></div>
            <article className="w-full border-2 border-[#0f172a] bg-white p-5 dark:border-slate-700 dark:bg-[#111827] sm:p-8 lg:p-10">
              <BlogContentRenderer content={exactPost.content} />
            </article>
          </MotionFade>
        </div>
      );
    }
  }

  // 2. Otherwise render this URL as a Folder Page
  const allPosts = await Blog.find({ published: { $ne: false } })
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

  const childFolders = sortChildFolders(Array.from(childFolderMap.values()));
  if (directPosts.length === 0 && childFolders.length === 0) {
    notFound();
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center gap-2 font-mono text-[10px] font-bold uppercase tracking-widest text-slate-500 dark:text-slate-400">
        <Link href="/blog" className="hover:text-[#ff4d00]">
          Blog
        </Link>
        {segments.map((seg, idx) => {
          const href = `/blog/${segments.slice(0, idx + 1).join("/")}`;
          const isLast = idx === segments.length - 1;
          return (
            <span key={href} className="inline-flex items-center gap-2">
              <ChevronRight className="h-3 w-3 text-[#ff4d00]" />
              {isLast ? (
                <span className="text-[#ff4d00]">{displayLabels[idx]}</span>
              ) : (
                <Link href={href} className="hover:text-[#ff4d00]">
                  {displayLabels[idx]}
                </Link>
              )}
            </span>
          );
        })}
      </div>

      <h1 className="text-3xl font-black uppercase tracking-tight text-[#0f172a] dark:text-white">
        {displayLabels[displayLabels.length - 1]}
      </h1>

      {childFolders.length > 0 && (
        <div className="space-y-3">
          <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#ff4d00]">
            Subcategories
          </p>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {childFolders.map((folder) => (
              <Link
                key={folder.slug}
                href={`/blog/${currentPath}/${folder.slug}`}
                className="flex items-center justify-between border-2 border-[#0f172a] bg-white p-4 transition hover:border-[#ff4d00] hover:shadow-[4px_4px_0_#ff4d00] dark:border-slate-700 dark:bg-[#111827]"
              >
                <span className="inline-flex items-center gap-2 font-bold uppercase text-[#0f172a] dark:text-white">
                  <FolderOpen className="h-4 w-4 text-[#ff4d00]" />
                  {folder.label}
                </span>
                <span className="font-mono text-[10px] font-bold text-slate-500 dark:text-slate-400">
                  {folder.count}
                </span>
              </Link>
            ))}
          </div>
        </div>
      )}

      {directPosts.length > 0 && (
        <div className="space-y-4">
          <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#ff4d00]">
            Briefings in this Folder
          </p>
          <div className="grid gap-5 sm:grid-cols-2">
            {directPosts.map((post) => {
              const cardCover = safeCoverUrl(post.coverImage);
              const cardTags = Array.isArray(post.tags) ? post.tags.slice(0, 3) : [];
              return (
                <Link
                  key={String(post._id)}
                  href={`/blog/${currentPath}/${post.slug}`}
                  className="group flex flex-col overflow-hidden border-2 border-[#0f172a] bg-white transition hover:border-[#ff4d00] hover:shadow-[6px_6px_0_#ff4d00] dark:border-slate-700 dark:bg-[#111827]"
                >
                  {cardCover && (
                    <div className="relative aspect-[16/9] w-full overflow-hidden border-b-2 border-[#0f172a] bg-slate-100 dark:border-slate-700 dark:bg-[#0b1120]">
                      <img
                        src={cardCover}
                        alt={post.title}
                        className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
                      />
                    </div>
                  )}
                  <div className="flex flex-1 flex-col justify-between gap-3 p-5">
                    <div className="space-y-2">
                      <div className="flex items-center justify-between font-mono text-[10px] font-bold uppercase text-[#ff4d00]">
                        <span>{post.category}</span>
                        <span className="text-slate-500 dark:text-slate-400">
                          {post.readTime || "4 min read"}
                        </span>
                      </div>
                      <h2 className="flex items-center justify-between gap-2 text-lg font-black text-[#0f172a] dark:text-white">
                        <span className="inline-flex items-center gap-2">
                          <FileText className="h-4 w-4 shrink-0 text-[#ff4d00]" />
                          {post.title}
                        </span>
                        <ArrowUpRight className="h-4 w-4 shrink-0 text-[#ff4d00] transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                      </h2>
                      <p className="line-clamp-2 text-xs text-slate-600 dark:text-slate-300">
                        {post.excerpt}
                      </p>
                    </div>
                    {cardTags.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 border-t border-slate-200 pt-3 dark:border-slate-800">
                        {cardTags.map((t) => (
                          <span
                            key={t}
                            className="bg-slate-100 px-2 py-0.5 font-mono text-[9px] font-bold uppercase text-slate-700 dark:bg-slate-800 dark:text-slate-300"
                          >
                            {t}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

// Dynamic OG helper for /api/og
export function buildBlogOgUrl(slugParts?: string[]) {
  const title = decodeURIComponent((slugParts ?? []).join(" / ")).replace(/[-_]+/g, " ") || "Dispatch";
  const params = new URLSearchParams({ tag: "LOG", title, subtitle: "Zohaib Madni · Technical Notes" });
  return `/api/og?${params.toString()}`;
}
