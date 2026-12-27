"use client";

import { BlueprintVisual } from "@/components/public/BlueprintVisual";

import { useEffect, useMemo, useRef, useState } from "react";
import { IndexToolbar, EmptyState } from "@/components/public/IndexControls";
import Link from "next/link";
import {
  Search,
  LayoutGrid,
  List,
  ArrowUpRight,
  Clock,
  Tag,
  FileText,
  Calendar,
  ChevronDown,
  Check,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";

export interface IndexedPost {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  readTime: string;
  publishedAt: string;
  tags: string[];
  category?: string;
  coverImage?: string;
}

export function BlogIndex({ posts }: { posts: IndexedPost[] }) {
  const [searchInput, setSearchInput] = useState("");
  const [query, setQuery] = useState("");
  const [activeTag, setActiveTag] = useState("ALL");
  const [view, setView] = useState<"GRID" | "INDEX">("GRID");
  const [tagMenuOpen, setTagMenuOpen] = useState(false);
  const tagRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onOutside = (e: MouseEvent) => {
      if (tagRef.current && !tagRef.current.contains(e.target as Node)) {
        setTagMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", onOutside);
    return () => document.removeEventListener("mousedown", onOutside);
  }, []);

  const tags = useMemo(() => {
    const all = new Set<string>();
    posts.forEach((p) => {
      if (p.category) all.add(p.category.toUpperCase());
      (p.tags || []).forEach((t) => all.add(t.toUpperCase()));
    });
    return ["ALL", ...Array.from(all).slice(0, 8)];
  }, [posts]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return posts.filter((p) => {
      const tagMatch =
        activeTag === "ALL" ||
        (p.category || "").toUpperCase() === activeTag ||
        p.tags.some((t) => t.toUpperCase() === activeTag);
      const qMatch =
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.excerpt.toLowerCase().includes(q) ||
        p.tags.some((t) => t.toLowerCase().includes(q));
      return tagMatch && qMatch;
    });
  }, [posts, activeTag, query]);

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    setQuery(searchInput);
  }

  return (
    <div className="space-y-6">
      {/* Standardized 2-Row Blueprint Control Bar */}
      <IndexToolbar
        filterLabel="Topic"
        categories={tags}
        activeCategory={activeTag}
        onCategoryChange={setActiveTag}
        view={view === "INDEX" ? "SPEC" : "GRID"}
        onViewChange={(v) => setView(v === "SPEC" ? "INDEX" : "GRID")}
        searchValue={searchInput}
        onSearchChange={setSearchInput}
        onSearchSubmit={handleSearchSubmit}
        searchPlaceholder="Search articles..."
        totalCount={filtered.length}
        countLabel="ARTICLES"
      />

      {/* Empty State */}
      {filtered.length === 0 ? (
        <div className="border-2 border-dashed border-slate-300 dark:border-slate-700 bg-white p-12 text-center">
          <FileText className="mx-auto h-6 w-6 text-slate-400" />
          <p className="mt-3 font-mono text-xs font-bold uppercase tracking-wider text-[#0f172a] dark:text-white">
            No matching articles
          </p>
          <p className="mt-1 font-mono text-[11px] text-slate-500 dark:text-slate-400">
            Try another keyword or topic.
          </p>
        </div>
      ) : view === "GRID" ? (
        <div className="grid gap-5 md:grid-cols-2">
          {filtered.map((post, idx) => (
            <Link
              key={post.id}
              href={`/blog/${post.slug}`}
              className="group flex flex-col justify-between border-2 border-[#0f172a] bg-white dark:border-slate-700 dark:bg-[#111827] transition hover:-translate-y-0.5 hover:shadow-[7px_7px_0_var(--zolf-accent)]"
            >
              <div>
                <div className="flex items-center justify-between border-b-2 border-[#0f172a] bg-[#0f172a] px-4 py-2 font-mono text-[10px] font-bold uppercase tracking-widest text-white">
                  <span className="text-[var(--zolf-accent)]">
                    LOG-{String(idx + 1).padStart(2, "0")} // {post.category || "WRITEUP"}
                  </span>
                  <span className="inline-flex items-center gap-1 text-slate-300">
                    <Clock className="h-3 w-3 text-[var(--zolf-accent)]" />
                    {post.readTime}
                  </span>
                </div>

                <BlueprintVisual
                  title={post.title}
                  category={post.category || "WRITEUP"}
                  imageUrl={post.coverImage}
                  kind="blog"
                  index={idx}
                />

                <div className="space-y-3 p-5">
                  <h2 className="text-xl font-black leading-snug tracking-tight text-[#0f172a] dark:text-white transition group-hover:text-[var(--zolf-accent)]">
                    {post.title}
                  </h2>
                  <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                    {post.excerpt}
                  </p>
                  {post.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {post.tags.slice(0, 4).map((tag) => (
                        <span
                          key={tag}
                          className="bg-slate-100 dark:bg-slate-800 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase text-[#0f172a] dark:text-white"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div className="flex items-center justify-between border-t border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0b1120] px-5 py-3 font-mono text-[10px] font-bold uppercase">
                <span className="inline-flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
                  <Calendar className="h-3 w-3 text-[var(--zolf-accent)]" />
                  {post.publishedAt}
                </span>
                <span className="inline-flex items-center gap-1 text-[#0f172a] dark:text-white transition group-hover:text-[var(--zolf-accent)]">
                  Read Dispatch
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <div className="overflow-x-auto border-2 border-[#0f172a] bg-white dark:border-slate-700 dark:bg-[#111827] shadow-[6px_6px_0_#0f172a]">
          <div className="flex items-center justify-between border-b border-slate-700 bg-[#0b1120] px-4 py-2 font-mono text-[10px] font-bold uppercase tracking-widest text-slate-400">
            <span>ARTICLES // {String(filtered.length).padStart(2, "0")} ENTRIES</span>
            <span className="text-[var(--zolf-accent)]">TOPIC: {activeTag}</span>
          </div>
          <div className="divide-y divide-slate-200">
            {filtered.map((post, idx) => (
              <Link
                key={post.id}
                href={`/blog/${post.slug}`}
                className="group flex flex-col justify-between gap-3 border-l-4 border-l-transparent p-5 transition hover:border-l-[var(--zolf-accent)] hover:bg-slate-50 dark:bg-[#0b1120] sm:flex-row sm:items-center"
              >
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex flex-wrap items-center gap-2 font-mono text-[10px] font-bold uppercase tracking-wider">
                    <span className="text-[var(--zolf-accent)]">
                      LOG-{String(idx + 1).padStart(2, "0")}
                    </span>
                    <span className="text-slate-300">/</span>
                    <span className="text-slate-500 dark:text-slate-400">{post.publishedAt}</span>
                  </div>
                  <h2 className="text-base font-black tracking-tight text-[#0f172a] dark:text-white transition group-hover:text-[var(--zolf-accent)]">
                    {post.title}
                  </h2>
                  <p className="line-clamp-1 text-xs text-slate-600 dark:text-slate-300">{post.excerpt}</p>
                </div>

                <div className="flex shrink-0 items-center gap-4 font-mono text-[10px] font-bold uppercase">
                  <span className="bg-slate-100 dark:bg-slate-800 px-2.5 py-1 text-[#0f172a] dark:text-white">
                    {post.readTime}
                  </span>
                  <ArrowUpRight className="h-4 w-4 text-slate-400 transition group-hover:text-[var(--zolf-accent)]" />
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}


