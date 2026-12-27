"use client";

import { useEffect, useMemo, useState } from "react";
import { IndexPagination } from "@/components/public/IndexPagination";
import Link from "next/link";
import {
  FolderOpen,
  FileText,
  ArrowUpRight,
  ArrowDownWideNarrow,
  ArrowUpNarrowWide,
  ChevronRight,
} from "lucide-react";
import { IndexToolbar, EmptyState } from "@/components/public/IndexControls";

export interface SerializedChildFolder {
  label: string;
  slug: string;
  count: number;
}

export interface SerializedFolderPost {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  readTime: string;
  coverImage: string | null;
  tags: string[];
  folderOrder: number | null;
  sqNumber: number | null;
  publishedAtMs: number;
}

export interface BreadcrumbItem {
  label: string;
  href: string;
  isLast: boolean;
}

export function BlogFolderBrowserClient({
  currentPath,
  breadcrumbs,
  folders,
  posts,
}: {
  currentPath: string;
  breadcrumbs: BreadcrumbItem[];
  folders: SerializedChildFolder[];
  posts: SerializedFolderPost[];
}) {
  const [category, setCategory] = useState("ALL");
  const [searchInput, setSearchInput] = useState("");
  const [view, setView] = useState<"GRID" | "SPEC">("GRID");
  // "DESC" = highest number first (default original behavior), "ASC" = lowest number first
  const [sortOrder, setSortOrder] = useState<"DESC" | "ASC">("DESC");
  const [folderPage, setFolderPage] = useState(1);
  const [folderPageSize, setFolderPageSize] = useState(6);
  const [postPage, setPostPage] = useState(1);
  const [postPageSize, setPostPageSize] = useState(6);

  const categories = useMemo(() => {
    const set = new Set<string>();
    folders.forEach((f) => set.add(f.label.toUpperCase()));
    posts.forEach((p) => {
      if (p.category?.trim()) set.add(p.category.trim().toUpperCase());
    });
    return ["ALL", ...Array.from(set)];
  }, [folders, posts]);

  const q = searchInput.trim().toLowerCase();

  const filteredFolders = useMemo(() => {
    return folders.filter((folder) => {
      const catOk =
        category === "ALL" || folder.label.toUpperCase() === category;
      if (!catOk) return false;
      if (!q) return true;
      return folder.label.toLowerCase().includes(q);
    });
  }, [folders, category, q]);

  const filteredPosts = useMemo(() => {
    const matched = posts.filter((post) => {
      const catOk =
        category === "ALL" ||
        (post.category || "GENERAL").toUpperCase() === category;
      if (!catOk) return false;
      if (!q) return true;
      return (
        post.title.toLowerCase().includes(q) ||
        post.excerpt.toLowerCase().includes(q) ||
        post.tags.some((t) => t.toLowerCase().includes(q))
      );
    });

    return [...matched].sort((a, b) => {
      const dir = sortOrder === "DESC" ? -1 : 1;

      if (a.folderOrder != null && b.folderOrder != null && a.folderOrder !== b.folderOrder) {
        return (a.folderOrder - b.folderOrder) * dir;
      }
      if (a.folderOrder != null && b.folderOrder == null) return -1;
      if (a.folderOrder == null && b.folderOrder != null) return 1;

      if (a.sqNumber != null && b.sqNumber != null && a.sqNumber !== b.sqNumber) {
        return (a.sqNumber - b.sqNumber) * dir;
      }

      if (a.publishedAtMs !== b.publishedAtMs) {
        return (a.publishedAtMs - b.publishedAtMs) * dir;
      }

      return a.title.localeCompare(b.title);
    });
  }, [posts, category, q, sortOrder]);

  const totalCount = filteredFolders.length + filteredPosts.length;

  useEffect(() => {
    setFolderPage(1);
    setPostPage(1);
  }, [category, searchInput, sortOrder]);

  useEffect(() => {
    setFolderPage(1);
  }, [folderPageSize]);

  useEffect(() => {
    setPostPage(1);
  }, [postPageSize]);

  const folderOffset = (folderPage - 1) * folderPageSize;
  const paginatedFolders = useMemo(
    () => filteredFolders.slice(folderOffset, folderOffset + folderPageSize),
    [filteredFolders, folderOffset, folderPageSize]
  );

  const postOffset = (postPage - 1) * postPageSize;
  const paginatedPosts = useMemo(
    () => filteredPosts.slice(postOffset, postOffset + postPageSize),
    [filteredPosts, postOffset, postPageSize]
  );

  return (
    <div className="space-y-8">
      <div className="space-y-3">
        <IndexToolbar
          filterLabel="Folder"
          categories={categories}
          activeCategory={category}
          onCategoryChange={setCategory}
          view={view}
          onViewChange={setView}
          searchValue={searchInput}
          onSearchChange={setSearchInput}
          searchPlaceholder="Search folders & topics..."
          totalCount={totalCount}
          countLabel="ITEMS"
        />

        {breadcrumbs.length > 0 && (
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-2 font-mono text-[10px] font-bold uppercase tracking-widest text-slate-500 dark:text-slate-400"
          >
            <Link href="/blog" className="hover:text-[var(--zolf-accent)]">
              Blog
            </Link>
            {breadcrumbs.map((crumb) => (
              <span key={crumb.href} className="inline-flex items-center gap-2">
                <ChevronRight className="h-3 w-3 text-[var(--zolf-accent)]" />
                {crumb.isLast ? (
                  <span className="text-[var(--zolf-accent)]">{crumb.label}</span>
                ) : (
                  <Link href={crumb.href} className="hover:text-[var(--zolf-accent)]">
                    {crumb.label}
                  </Link>
                )}
              </span>
            ))}
          </nav>
        )}
      </div>

      {totalCount === 0 ? (
        <EmptyState
          title="No matching folders or briefings"
          description="Try another keyword or reset filters."
          onReset={() => {
            setCategory("ALL");
            setSearchInput("");
          }}
        />
      ) : (
        <>
          {filteredFolders.length > 0 && (
            <section className="space-y-4">
              <div className="flex items-end justify-between border-b-2 border-[#0f172a] pb-2 dark:border-slate-700">
                <h2 className="inline-flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-[0.2em] text-[#0f172a] dark:text-slate-100">
                  <FolderOpen className="h-4 w-4 text-[var(--zolf-accent)]" />
                  <span>
                    <span className="mr-2 text-[var(--zolf-accent)]">01 /</span>Subcategories
                  </span>
                </h2>
                <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-slate-500 dark:text-slate-400">
                  {filteredFolders.length} FOLDER{filteredFolders.length === 1 ? "" : "S"}
                </span>
              </div>

              <div
                className={
                  view === "GRID"
                    ? "grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
                    : "space-y-3"
                }
              >
                {paginatedFolders.map((folder) => (
                  <Link
                    key={folder.slug}
                    href={`/blog/${currentPath}/${folder.slug}`}
                    className={`group flex items-center justify-between border-2 border-[#0f172a] bg-white p-4 shadow-[4px_4px_0_#0f172a] transition hover:-translate-y-0.5 hover:border-[var(--zolf-accent)] hover:shadow-[5px_5px_0_var(--zolf-accent)] dark:border-slate-700 dark:bg-[#111827] ${
                      view === "SPEC" ? "w-full" : ""
                    }`}
                  >
                    <span className="inline-flex items-center gap-2 font-bold uppercase text-[#0f172a] dark:text-white">
                      <FolderOpen className="h-4 w-4 text-[var(--zolf-accent)]" />
                      {folder.label}
                    </span>
                    <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-bold text-slate-500 dark:text-slate-400">
                      {folder.count}
                      <ArrowUpRight className="h-3.5 w-3.5 text-[var(--zolf-accent)] transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </span>
                  </Link>
                ))}
              </div>
            
              <IndexPagination
                currentPage={folderPage}
                totalItems={filteredFolders.length}
                pageSize={folderPageSize}
                onPageChange={setFolderPage}
                onPageSizeChange={setFolderPageSize}
                itemLabel="SUBCATEGORIES"
              />
            </section>
          )}

          {filteredPosts.length > 0 && (
            <section className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-[#0f172a] pb-2 dark:border-slate-700">
                <h2 className="inline-flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-[0.2em] text-[#0f172a] dark:text-slate-100">
                  <FileText className="h-4 w-4 text-[var(--zolf-accent)]" />
                  <span>
                    <span className="mr-2 text-[var(--zolf-accent)]">02 /</span>Briefings in this Folder
                  </span>
                </h2>

                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() =>
                      setSortOrder((prev) => (prev === "DESC" ? "ASC" : "DESC"))
                    }
                    className="inline-flex items-center gap-1.5 border border-[#0f172a] bg-white px-2.5 py-1 font-mono text-[10px] font-bold uppercase tracking-widest text-[#0f172a] transition hover:border-[var(--zolf-accent)] hover:text-[var(--zolf-accent)] dark:border-slate-700 dark:bg-[#111827] dark:text-slate-200"
                    title="Toggle order based on admin folder number"
                  >
                    {sortOrder === "DESC" ? (
                      <>
                        <ArrowDownWideNarrow className="h-3.5 w-3.5 text-[var(--zolf-accent)]" />
                        <span>High → Low</span>
                      </>
                    ) : (
                      <>
                        <ArrowUpNarrowWide className="h-3.5 w-3.5 text-[var(--zolf-accent)]" />
                        <span>Low → High</span>
                      </>
                    )}
                  </button>
                  <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-slate-500 dark:text-slate-400">
                    {filteredPosts.length} DIRECT
                  </span>
                </div>
              </div>

              <div
                className={
                  view === "GRID"
                    ? "grid gap-5 sm:grid-cols-2"
                    : "space-y-3"
                }
              >
                {paginatedPosts.map((post) => (
                  <Link
                    key={post.id}
                    href={`/blog/${currentPath}/${post.slug}`}
                    className={`group overflow-hidden border-2 border-[#0f172a] bg-white shadow-[5px_5px_0_#0f172a] transition hover:-translate-y-0.5 hover:border-[var(--zolf-accent)] hover:shadow-[6px_6px_0_var(--zolf-accent)] dark:border-slate-700 dark:bg-[#111827] ${
                      view === "SPEC"
                        ? "flex flex-col sm:flex-row sm:items-center sm:justify-between"
                        : "flex flex-col"
                    }`}
                  >
                    {view === "GRID" && post.coverImage && (
                      <div className="relative aspect-[16/9] w-full overflow-hidden border-b-2 border-[#0f172a] bg-slate-100 dark:border-slate-700 dark:bg-[#0b1120]">
                        <img
                          src={post.coverImage}
                          alt={post.title}
                          loading="lazy" decoding="async" className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
                        />
                      </div>
                    )}
                    <div className="flex flex-1 flex-col justify-between gap-3 p-5">
                      <div className="space-y-2">
                        <div className="flex items-center justify-between font-mono text-[10px] font-bold uppercase text-[var(--zolf-accent)]">
                          <span>{post.category}</span>
                          <span className="text-slate-500 dark:text-slate-400">
                            {post.readTime}
                          </span>
                        </div>
                        <h3 className="flex items-center justify-between gap-2 text-lg font-black text-[#0f172a] dark:text-white">
                          <span className="inline-flex items-center gap-2">
                            <FileText className="h-4 w-4 shrink-0 text-[var(--zolf-accent)]" />
                            {post.title}
                          </span>
                          <ArrowUpRight className="h-4 w-4 shrink-0 text-[var(--zolf-accent)] transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                        </h3>
                        <p className="line-clamp-2 text-xs text-slate-600 dark:text-slate-300">
                          {post.excerpt}
                        </p>
                      </div>
                      {post.tags.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 border-t border-slate-200 pt-3 dark:border-slate-800">
                          {post.tags.map((t) => (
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
                ))}
              </div>
            
              <IndexPagination
                currentPage={postPage}
                totalItems={filteredPosts.length}
                pageSize={postPageSize}
                onPageChange={setPostPage}
                onPageSizeChange={setPostPageSize}
                itemLabel="BRIEFINGS"
              />
            </section>
          )}
        </>
      )}
    </div>
  );
}


