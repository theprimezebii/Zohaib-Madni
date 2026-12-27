export const metadata = { title: "Briefings" };

import Link from "next/link";
import { FolderOpen, FileText, ArrowUpRight, BookOpen } from "lucide-react";
import { connectDB } from "@/lib/db/connect";
import { Blog } from "@/lib/models/Blog";
import { PageHero, PageDispatch } from "@/components/public/PageShell";
import { MotionFade } from "@/components/public/MotionFade";
import { BlogFoldersClient } from "@/components/public/BlogFoldersClient";

export const dynamic = "force-dynamic";

function slugifySegment(raw: string): string {
  return raw
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

export default async function BlogIndexPage() {
  await connectDB();
  const allPosts = await Blog.find({ published: { $ne: false } })
    .select("-content").sort({ publishedAt: -1, createdAt: -1 })
    .lean();

  const rootPosts = allPosts.filter(
    (p) => !p.folderPath || p.folderPath.trim() === ""
  );

  const folderMap = new Map<
    string,
    { label: string; slug: string; postCount: number; subFolders: Set<string> }
  >();

  for (const p of allPosts) {
    const rawParts = (p.folderPath || "")
      .split("/")
      .map((s) => s.trim())
      .filter(Boolean);
    if (rawParts.length === 0) continue;

    const topLabel = rawParts[0];
    const topSlug = slugifySegment(topLabel);
    if (!topSlug) continue;

    const existing = folderMap.get(topSlug);
    if (existing) {
      existing.postCount += 1;
      if (rawParts.length > 1) existing.subFolders.add(rawParts[1]);
    } else {
      const subFolders = new Set<string>();
      if (rawParts.length > 1) subFolders.add(rawParts[1]);
      folderMap.set(topSlug, {
        label: topLabel,
        slug: topSlug,
        postCount: 1,
        subFolders,
      });
    }
  }

  const topFolders = Array.from(folderMap.values());

  return (
    <div className="space-y-12">
      <PageHero
        eyebrow="KNOWLEDGE BASE // BRIEFINGS"
        statusText="INDEX ACTIVE"
        title="Field Briefings"
        subtitle="Writeups // Labs // Engineering Notes"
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
          { label: "TOTAL POSTS", value: String(allPosts.length).padStart(2, "0") },
          {
            label: "TOP FOLDERS",
            value: String(topFolders.length).padStart(2, "0"),
            accent: true,
          },
          { label: "ROOT POSTS", value: String(rootPosts.length).padStart(2, "0") },
        ]}
      />

      {topFolders.length > 0 && (
        <MotionFade delay={0.05}>
          <BlogFoldersClient
            folders={topFolders.map((f) => ({
              label: f.label,
              slug: f.slug,
              postCount: f.postCount,
              subFolders: Array.from(f.subFolders),
            }))}
          />
        </MotionFade>
      )}

      {rootPosts.length > 0 && (
        <MotionFade delay={0.1}>
          <section className="space-y-4">
            <div className="flex items-end justify-between border-b-2 border-[#0f172a] pb-2 dark:border-slate-700">
              <h2 className="inline-flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-[0.2em] text-[#0f172a] dark:text-slate-100">
                <FileText className="h-4 w-4 text-[var(--zolf-accent)]" />
                <span>
                  <span className="mr-2 text-[var(--zolf-accent)]">02 /</span>General Briefings
                </span>
              </h2>
              <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-slate-500 dark:text-slate-400">
                {rootPosts.length} DIRECT
              </span>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              {rootPosts.map((post) => (
                <Link
                  key={String(post._id)}
                  href={`/blog/${post.slug}`}
                  className="space-y-2 border-2 border-[#0f172a] bg-white p-5 transition hover:border-[var(--zolf-accent)] hover:shadow-[6px_6px_0_var(--zolf-accent)] dark:border-slate-700 dark:bg-[#111827]"
                >
                  <div className="flex items-center justify-between font-mono text-[10px] font-bold uppercase text-[var(--zolf-accent)]">
                    <span>{post.category || "GENERAL"}</span>
                    <span className="text-slate-500 dark:text-slate-400">
                      {post.readTime || "4 min read"}
                    </span>
                  </div>
                  <h3 className="flex items-center gap-2 text-lg font-black text-[#0f172a] dark:text-white">
                    <FileText className="h-4 w-4 shrink-0 text-[var(--zolf-accent)]" />
                    <span>{post.title}</span>
                  </h3>
                  <p className="line-clamp-2 text-xs text-slate-600 dark:text-slate-300">
                    {post.excerpt}
                  </p>
                </Link>
              ))}
            </div>
          </section>
        </MotionFade>
      )}

      <PageDispatch
        primaryLabel="Projects"
        primaryHref="/projects"
        secondaryLabel="Gallery"
        secondaryHref="/gallery"
      />
    </div>
  );
}




