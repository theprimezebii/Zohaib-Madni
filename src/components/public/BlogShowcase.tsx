"use client";

import { useState, useMemo, useEffect, useRef } from "react";
import Link from "next/link";
import { ArrowRight, Clock, Tag, ChevronDown } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { BlueprintTiltCard } from "@/components/public/BlueprintTiltCard";
import { BlueprintVisual } from "@/components/public/BlueprintVisual";

export interface ShowcaseBlog {
  id: string;
  slug: string;
  title: string;
  category: string;
  excerpt: string;
  readTime: string;
  tags: string[];
  imageUrl?: string;
}

export function BlogShowcase({ posts }: { posts: ShowcaseBlog[] }) {
  const [blogCatOpen, setBlogCatOpen] = useState(false);
  const blogCatRef = useRef<HTMLDivElement>(null);
  useEffect(() => { const onDoc = (e: MouseEvent) => { if (blogCatRef.current && !blogCatRef.current.contains(e.target as Node)) setBlogCatOpen(false); }; document.addEventListener("mousedown", onDoc); return () => document.removeEventListener("mousedown", onDoc); }, []);
  const [activeCategory, setActiveCategory] = useState("ALL");

  const categories = useMemo(() => {
    const unique = Array.from(new Set(posts.map((p) => p.category.toUpperCase())));
    return ["ALL", ...unique];
  }, [posts]);

  const filtered = useMemo(() => {
    if (activeCategory === "ALL") return posts;
    return posts.filter((p) => p.category.toUpperCase() === activeCategory);
  }, [posts, activeCategory]);

  if (posts.length === 0) {
    return (
      <div className="bp-card p-10 text-center font-mono text-xs text-slate-500">
        No published posts yet. Publish your first article from the Admin Console.
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {categories.length > 1 && (
        <div className="flex flex-wrap items-center gap-2">
          {categories.map((cat) => {
            const active = activeCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setActiveCategory(cat)}
                className={`relative border px-3.5 py-1.5 font-mono text-[11px] font-bold uppercase tracking-wider transition ${
                  active
                    ? "border-[#0f172a] bg-[#0f172a] text-white"
                    : "border-slate-300 bg-white text-slate-600 hover:border-[#0f172a] hover:text-[#0f172a]"
                }`}
              >
                {cat}
                {active && (
                  <motion.span
                    layoutId="activeBlogFilterAccent"
                    className="absolute inset-x-0 bottom-0 h-[2px] bg-[var(--zolf-accent)]"
                  />
                )}
              </button>
            );
          })}
        </div>
      )}

      <motion.div layout className="grid gap-6 md:grid-cols-2">
        <AnimatePresence mode="popLayout">
          {filtered.map((post, index) => (
            <motion.div
              key={post.id}
              layout
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.22 }}
              className="h-full"
            >
              <BlueprintTiltCard className="group h-full">
                <Link
                  href={`/blog/${post.slug}`}
                  className="flex h-full flex-col justify-between"
                >
                  <div>
                    <BlueprintVisual
                      title={post.title}
                      category={post.category}
                      imageUrl={post.imageUrl}
                      index={index}
                      kind="blog"
                    />
                    <div className="p-6">
                      <div className="flex items-center justify-between gap-2 font-mono text-[10px] font-bold uppercase tracking-wider">
                        <span className="text-[var(--zolf-accent)]">{post.category}</span>
                        <span className="inline-flex items-center gap-1 text-slate-500">
                          <Clock className="h-3 w-3" />
                          {post.readTime}
                        </span>
                      </div>
                      <h2 className="mt-2.5 text-xl font-bold text-[#0f172a] transition group-hover:text-[var(--zolf-accent)]">
                        {post.title}
                      </h2>
                      <p className="mt-2 text-sm leading-relaxed text-slate-600">
                        {post.excerpt}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-3 border-t border-slate-200 px-6 py-4">
                    <div className="flex flex-wrap gap-1.5">
                      {post.tags.slice(0, 3).map((tag) => (
                        <span
                          key={tag}
                          className="inline-flex items-center gap-1 bg-slate-100 px-2 py-0.5 font-mono text-[10px] font-semibold text-slate-700"
                        >
                          <Tag className="h-2.5 w-2.5 text-[var(--zolf-accent)]" />
                          {tag}
                        </span>
                      ))}
                    </div>
                    <span className="inline-flex shrink-0 items-center gap-1 font-mono text-xs font-bold uppercase text-[#0f172a]">
                      Read <ArrowRight className="h-3.5 w-3.5 text-[var(--zolf-accent)]" />
                    </span>
                  </div>
                </Link>
              </BlueprintTiltCard>
            </motion.div>
          ))}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
