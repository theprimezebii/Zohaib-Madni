"use client";

import { useState, useMemo, useEffect, useRef } from "react";
import { ArrowUpRight, Code2, ChevronDown } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { BlueprintTiltCard } from "@/components/public/BlueprintTiltCard";
import { BlueprintVisual } from "@/components/public/BlueprintVisual";
import {
  RecordDetailModal,
  type DetailRecord,
} from "@/components/public/RecordDetailModal";

export interface ShowcaseProject {
  id: string;
  title: string;
  category: string;
  summary: string;
  description?: string;
  status: string;
  techStack: string[];
  imageUrl?: string;
  liveUrl?: string;
  repoUrl?: string;
}

export function ProjectShowcase({
  projects,
  showFilters = true,
}: {
  projects: ShowcaseProject[];
  showFilters?: boolean;
}) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [projCatOpen, setProjCatOpen] = useState(false);
  const projCatRef = useRef<HTMLDivElement>(null);
  useEffect(() => { const onDoc = (e: MouseEvent) => { if (projCatRef.current && !projCatRef.current.contains(e.target as Node)) setProjCatOpen(false); }; document.addEventListener("mousedown", onDoc); return () => document.removeEventListener("mousedown", onDoc); }, []);
  const [activeCategory, setActiveCategory] = useState("ALL");

  const categories = useMemo(() => {
    const unique = Array.from(new Set(projects.map((p) => p.category.toUpperCase())));
    return ["ALL", ...unique];
  }, [projects]);

  const filtered = useMemo(() => {
    if (!showFilters || activeCategory === "ALL") return projects;
    return projects.filter((p) => p.category.toUpperCase() === activeCategory);
  }, [projects, activeCategory, showFilters]);

  const modalItems: DetailRecord[] = useMemo(
    () =>
      filtered.map((p) => ({
        id: p.id,
        title: p.title,
        subtitle: p.techStack.join(" Â· "),
        category: p.category.toUpperCase(),
        meta: p.status,
        summary: p.description || p.summary,
        images: p.imageUrl ? [p.imageUrl] : [],
        externalUrl: p.liveUrl || p.repoUrl || undefined,
        externalLabel: p.liveUrl ? "Open Live" : "View Repository",
    secondaryUrl: p.liveUrl && p.repoUrl ? p.repoUrl : undefined,
    secondaryLabel: "View Code",
      })),
    [filtered]
  );

  return (
    <div className="space-y-6">
      {showFilters && categories.length > 1 && (
        <div className="flex flex-wrap items-center gap-2">
          {categories.map((cat) => {
            const active = activeCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  setActiveCategory(cat);
                  setActiveIndex(null);
                }}
                className={`relative border px-3.5 py-1.5 font-mono text-[11px] font-bold uppercase tracking-wider transition ${
                  active
                    ? "border-[#0f172a] bg-[#0f172a] text-white dark:border-slate-700"
                    : "border-slate-300 bg-white text-slate-600 hover:border-[#0f172a] hover:text-[#0f172a] dark:border-slate-600 dark:bg-[#111827] dark:text-slate-300 dark:hover:border-slate-400 dark:hover:text-white"
                }`}
              >
                {cat}
                {active && (
                  <motion.span
                    layoutId="activeFilterAccent"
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
          {filtered.map((project, index) => (
            <motion.div
              key={project.id}
              layout
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.22 }}
              className="h-full"
            >
              <BlueprintTiltCard className="group h-full">
                <article
                  className="flex h-full cursor-pointer flex-col justify-between"
                  onClick={() => setActiveIndex(index)}
                >
                  <div>
                    <BlueprintVisual
                      title={project.title}
                      category={project.category}
                      imageUrl={project.imageUrl}
                      index={index}
                    />
                    <div className="p-6">
                      <div className="flex items-center justify-end font-mono text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                        <span className="text-[var(--zolf-accent)]">{project.status}</span>
                      </div>
                      <h3 className="mt-2.5 text-2xl font-bold tracking-tight text-[#0f172a] dark:text-slate-100">
                        {project.title}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                        {project.summary}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 px-6 py-4 dark:border-slate-700">
                    <div className="flex flex-wrap gap-1.5">
                      {project.techStack.slice(0, 3).map((tech) => (
                        <span
                          key={tech}
                          className="bg-slate-100 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase text-slate-700 dark:bg-slate-800 dark:text-slate-200"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>

                    <div className="flex items-center gap-3 font-mono text-[10px] font-bold uppercase tracking-wider">
                      {project.repoUrl && (
                        <a
                          href={project.repoUrl}
                          target="_blank"
                          rel="noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          className="inline-flex items-center gap-1 text-slate-500 hover:text-[var(--zolf-accent)] dark:text-slate-400"
                        >
                          <Code2 className="h-3 w-3" />
                          Code
                        </a>
                      )}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setActiveIndex(index);
                        }}
                        className="inline-flex items-center gap-1 text-[var(--zolf-accent)] hover:underline"
                      >
                        Inspect
                        <ArrowUpRight className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                </article>
              </BlueprintTiltCard>
            </motion.div>
          ))}
        </AnimatePresence>
      </motion.div>

      <RecordDetailModal
        items={modalItems}
        activeIndex={activeIndex}
        onClose={() => setActiveIndex(null)}
        onSelectIndex={setActiveIndex}
      />
    </div>
  );
}
