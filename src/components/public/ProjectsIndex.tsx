"use client";

import { BlueprintVisual } from "@/components/public/BlueprintVisual";
import { RecordDetailModal, type DetailRecord } from "@/components/public/RecordDetailModal";

import { useEffect, useMemo, useRef, useState } from "react";
import { IndexToolbar, EmptyState } from "@/components/public/IndexControls";
import { IndexPagination } from "@/components/public/IndexPagination";
import {
  Search,
  LayoutGrid,
  List,
  ExternalLink,
  Code2,
  X,
  ArrowUpRight,
  Layers,
  Terminal,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  ArrowUpDown,
  Check,
} from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";

export interface IndexedProject {
  id: string;
  title: string;
  category: string;
  summary: string;
  description?: string;
  status: string;
  featured: boolean;
  techStack: string[];
  imageUrl?: string;
  liveUrl?: string;
  repoUrl?: string;
}

type SortKey = "FEATURED" | "TITLE" | "STATUS";

const SORT_OPTIONS: { value: SortKey; label: string }[] = [
  { value: "FEATURED", label: "Featured First" },
  { value: "TITLE", label: "Title Aâ€“Z" },
  { value: "STATUS", label: "Status" },
];

export function ProjectsIndex({ projects }: { projects: IndexedProject[] }) {
  const [searchInput, setSearchInput] = useState("");
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("ALL");
  const [catOpen, setCatOpen] = useState(false);
  const [view, setView] = useState<"GRID" | "TABLE">("GRID");
  const [sortBy, setSortBy] = useState<SortKey>("FEATURED");
  const [sortOpen, setSortOpen] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(6);
  const catRef = useRef<HTMLDivElement>(null);
  const sortRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onClickOutside = (e: MouseEvent) => {
      if (catRef.current && !catRef.current.contains(e.target as Node)) {
        setCatOpen(false);
      }
      if (sortRef.current && !sortRef.current.contains(e.target as Node)) {
        setSortOpen(false);
      }
    };
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, []);

  const categories = useMemo(() => {
    const unique = Array.from(
      new Set(projects.map((p) => (p.category || "SYSTEM").toUpperCase()))
    );
    return ["ALL", ...unique];
  }, [projects]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = projects.filter((p) => {
      const catMatch =
        category === "ALL" || (p.category || "SYSTEM").toUpperCase() === category;
      const qMatch =
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.summary.toLowerCase().includes(q) ||
        p.techStack.some((t) => t.toLowerCase().includes(q));
      return catMatch && qMatch;
    });

    return [...list].sort((a, b) => {
      if (sortBy === "TITLE") return a.title.localeCompare(b.title);
      if (sortBy === "STATUS") return (a.status || "").localeCompare(b.status || "");
      return Number(b.featured) - Number(a.featured);
    });
  }, [projects, category, query, sortBy]);

  const selectedIndex = useMemo(
    () => (selectedId ? filtered.findIndex((p) => p.id === selectedId) : -1),
    [filtered, selectedId]
  );
  const selected = selectedIndex >= 0 ? filtered[selectedIndex] : null;

  const modalItems: DetailRecord[] = useMemo(
    () =>
      filtered.map((p) => ({
        id: p.id,
        title: p.title,
        subtitle: p.techStack.join(" Â· ") || undefined,
        category: (p.category || "SYSTEM").toUpperCase(),
        meta: p.status || undefined,
        summary: p.description || p.summary,
        images: p.imageUrl ? [p.imageUrl] : [],
        externalUrl: p.liveUrl || p.repoUrl || undefined,
        externalLabel: p.liveUrl ? "Open Live" : "View Repository",
    secondaryUrl: p.liveUrl && p.repoUrl ? p.repoUrl : undefined,
    secondaryLabel: "View Code",
      })),
    [filtered]
  );

  useEffect(() => {
    if (!selected) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setSelectedId(null);
      } else if (e.key === "ArrowRight") {
        const next = filtered[(selectedIndex + 1) % filtered.length];
        if (next) setSelectedId(next.id);
      } else if (e.key === "ArrowLeft") {
        const prev = filtered[(selectedIndex - 1 + filtered.length) % filtered.length];
        if (prev) setSelectedId(prev.id);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selected, selectedIndex, filtered]);

  function statusBadge(status: string) {
    const s = (status || "ACTIVE").toUpperCase();
    if (s.includes("LIVE")) return "bg-emerald-600 text-white";
    if (s.includes("ACTIVE")) return "bg-[var(--zolf-accent)] text-white";
    return "bg-[#0f172a] text-white";
  }

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    setQuery(searchInput);
  }

  const activeSortLabel =
    SORT_OPTIONS.find((o) => o.value === sortBy)?.label ?? "Featured First";

  useEffect(() => {
    setPage(1);
  }, [query, category, sortBy, pageSize]);

  const pageOffset = (page - 1) * pageSize;
  const paginatedProjects = useMemo(
    () => filtered.slice(pageOffset, pageOffset + pageSize),
    [filtered, pageOffset, pageSize]
  );

  return (
    <div className="space-y-6">
      {/* Standardized 2-Row Blueprint Control Bar */}
      <IndexToolbar
        filterLabel="Cat"
        categories={categories}
        activeCategory={category}
        onCategoryChange={setCategory}
        sortOptions={SORT_OPTIONS}
        activeSort={sortBy}
        onSortChange={(val) => setSortBy(val as SortKey)}
        view={view === "TABLE" ? "SPEC" : "GRID"}
        onViewChange={(v) => setView(v === "SPEC" ? "TABLE" : "GRID")}
        searchValue={searchInput}
        onSearchChange={setSearchInput}
        onSearchSubmit={handleSearchSubmit}
        searchPlaceholder="Search projects..."
        totalCount={filtered.length}
        countLabel="RECORDS"
      />

      <div className="flex items-end justify-between border-b-2 border-[#0f172a] pb-2 dark:border-slate-700">
        <span className="font-mono text-xs font-bold uppercase tracking-[0.2em] text-[#0f172a] dark:text-white">
          <span className="mr-2 text-[var(--zolf-accent)]">01 /</span>System Index
        </span>
        <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-slate-500 dark:text-slate-400">
          {filtered.length} {filtered.length === 1 ? "RECORD" : "RECORDS"}
        </span>
      </div>

      {/* Empty State */}
      {filtered.length === 0 ? (
        <div className="border-2 border-dashed border-slate-300 dark:border-slate-700 dark:border-slate-600 bg-white dark:bg-[#111827] p-12 text-center">
          <Terminal className="mx-auto h-6 w-6 text-slate-400" />
          <p className="mt-3 font-mono text-xs font-bold uppercase tracking-wider text-[#0f172a] dark:text-white dark:text-slate-100">
            No matching projects
          </p>
          <p className="mt-1 font-mono text-[11px] text-slate-500 dark:text-slate-400 dark:text-slate-400">
            Try another keyword or category.
          </p>
        </div>
      ) : view === "GRID" ? (
        <div className="grid gap-5 md:grid-cols-2">
          {paginatedProjects.map((proj, idx) => (
            <article
              key={proj.id}
              className="group flex flex-col justify-between border-2 border-[#0f172a] dark:border-slate-700 bg-white dark:bg-[#111827] transition hover:-translate-y-0.5 hover:shadow-[7px_7px_0_var(--zolf-accent)]"
            >
              <div>
                <div className="flex items-center justify-between border-b-2 border-[#0f172a] dark:border-slate-700 bg-[#0f172a] px-4 py-2 font-mono text-[10px] font-bold uppercase tracking-widest text-white">
                  <span className="text-[var(--zolf-accent)]">
                    MOD-{String(pageOffset + idx + 1).padStart(2, "0")} // {proj.category || "BUILD"}
                  </span>
                  <span className={`px-2 py-0.5 text-[9px] ${statusBadge(proj.status)}`}>
                    {proj.status || "ACTIVE"}
                  </span>
                </div>

                <BlueprintVisual
                  title={proj.title}
                  category={proj.category}
                  imageUrl={proj.imageUrl}
                  kind="project"
                  index={idx}
                />

                <div className="space-y-3 p-5">
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="text-xl font-black uppercase tracking-tight text-[#0f172a] dark:text-white dark:text-slate-100 transition group-hover:text-[var(--zolf-accent)]">
                      {proj.title}
                    </h3>
                    {proj.featured && (
                      <span className="shrink-0 border border-[var(--zolf-accent)] px-2 py-0.5 font-mono text-[9px] font-bold uppercase text-[var(--zolf-accent)]">
                        FEATURED
                      </span>
                    )}
                  </div>

                  <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300 dark:text-slate-200">
                    {proj.summary}
                  </p>

                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {(proj.techStack || []).slice(0, 6).map((tech) => (
                      <span
                        key={tech}
                        className="bg-slate-100 dark:bg-slate-800 dark:bg-slate-800 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase text-[#0f172a] dark:text-white dark:text-slate-100"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between gap-2 border-t border-slate-200 dark:border-slate-700 dark:border-slate-700 bg-slate-50 dark:bg-[#0b1120] dark:bg-[#0f172a] px-5 py-3">
                <button
                  type="button"
                  onClick={() => setSelectedId(proj.id)}
                  className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#0f172a] dark:text-white dark:text-slate-100 transition hover:text-[var(--zolf-accent)]"
                >
                  View Details +
                </button>
                <div className="flex items-center gap-2">
                  {proj.repoUrl && (
                    <a
                      href={proj.repoUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 border border-slate-300 dark:border-slate-700 dark:border-slate-600 bg-white dark:bg-[#111827] px-2.5 py-1 font-mono text-[10px] font-bold uppercase text-[#0f172a] dark:text-white dark:text-slate-100 transition hover:border-[#0f172a] dark:border-slate-700"
                    >
                      <Code2 className="h-3 w-3" />
                      Code
                    </a>
                  )}
                  {proj.liveUrl && (
                    <a
                      href={proj.liveUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="bp-btn-primary inline-flex items-center gap-1 px-3 py-1 font-mono text-[10px] font-bold uppercase"
                    >
                      Launch
                      <ArrowUpRight className="h-3 w-3" />
                    </a>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="border-2 border-[#0f172a] dark:border-slate-700 bg-white dark:bg-[#111827] shadow-[6px_6px_0_#0f172a]">
          <div className="flex items-center justify-between border-b border-slate-700 bg-[#0b1120] px-4 py-2 font-mono text-[10px] font-bold uppercase tracking-widest text-slate-400">
            <span>PROJECT INDEX // {String(filtered.length).padStart(2, "0")} MODULES</span>
            <span className="text-[var(--zolf-accent)]">
              <span className="md:hidden">SWIPE â†’</span>
              <span className="hidden md:inline">SORT: {activeSortLabel}</span>
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] border-collapse text-left font-mono text-xs">
              <thead className="border-b-2 border-[#0f172a] dark:border-slate-700 bg-[#0f172a] text-[10px] uppercase tracking-widest text-white">
                <tr>
                  <th className="w-12 px-4 py-3 text-[var(--zolf-accent)]">ID</th>
                  <th className="min-w-[160px] px-4 py-3">Module</th>
                  <th className="w-36 px-4 py-3">Category</th>
                  <th className="min-w-[180px] px-4 py-3">Stack</th>
                  <th className="w-24 px-4 py-3">Status</th>
                  <th className="w-24 px-4 py-3">Links</th>
                  <th className="w-24 px-4 py-3 text-right">Spec</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {paginatedProjects.map((proj, idx) => (
                  <tr
                    key={proj.id}
                    className="group h-14 border-l-4 border-l-transparent transition hover:border-l-[var(--zolf-accent)] hover:bg-slate-50 dark:bg-[#0b1120] dark:bg-[#0f172a]"
                  >
                    <td className="whitespace-nowrap px-4 py-3 font-bold text-[var(--zolf-accent)]">
                      {String(pageOffset + idx + 1).padStart(2, "0")}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3">
                      <div className="flex items-center gap-2">
                        <span className="font-sans text-sm font-black uppercase tracking-tight text-[#0f172a] dark:text-white dark:text-slate-100 group-hover:text-[var(--zolf-accent)]">
                          {proj.title}
                        </span>
                        {proj.featured && (
                          <span className="border border-[var(--zolf-accent)] px-1.5 py-0.5 text-[8px] font-bold uppercase text-[var(--zolf-accent)]">
                            â˜…
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-[10px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 dark:text-slate-300">
                      {proj.category}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-nowrap items-center gap-1">
                        {proj.techStack.slice(0, 3).map((t) => (
                          <span
                            key={t}
                            className="whitespace-nowrap border border-slate-200 dark:border-slate-700 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 dark:bg-slate-800 px-1.5 py-0.5 text-[9px] font-bold uppercase text-[#0f172a] dark:text-white dark:text-slate-100"
                          >
                            {t}
                          </span>
                        ))}
                        {proj.techStack.length > 3 && (
                          <span className="whitespace-nowrap px-1 py-0.5 text-[9px] font-bold text-slate-400">
                            +{proj.techStack.length - 3}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3">
                      <span className={`px-2 py-0.5 text-[9px] font-bold uppercase ${statusBadge(proj.status)}`}>
                        {proj.status || "ACTIVE"}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3">
                      <div className="flex items-center gap-1.5">
                        {proj.repoUrl && (
                          <a
                            href={proj.repoUrl}
                            target="_blank"
                            rel="noreferrer"
                            title="Source Code"
                            className="border border-slate-300 dark:border-slate-700 dark:border-slate-600 bg-white dark:bg-[#111827] p-1 text-[#0f172a] dark:text-white dark:text-slate-100 transition hover:border-[#0f172a] dark:border-slate-700 hover:bg-[#0f172a] hover:text-white"
                          >
                            <Code2 className="h-3.5 w-3.5" />
                          </a>
                        )}
                        {proj.liveUrl && (
                          <a
                            href={proj.liveUrl}
                            target="_blank"
                            rel="noreferrer"
                            title="Launch Live"
                            className="border border-[var(--zolf-accent)] bg-[var(--zolf-accent)] p-1 text-white transition hover:border-[#0f172a] dark:border-slate-700 hover:bg-[#0f172a]"
                          >
                            <ArrowUpRight className="h-3.5 w-3.5" />
                          </a>
                        )}
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => setSelectedId(proj.id)}
                        className="border border-[#0f172a] dark:border-slate-700 bg-white dark:bg-[#111827] px-2.5 py-1 font-mono text-[10px] font-bold uppercase text-[#0f172a] dark:text-white dark:text-slate-100 transition hover:bg-[#0f172a] hover:text-white"
                      >
                        Inspect
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Project Spec Modal with Prev / Next Keyboard Navigation */}
      <RecordDetailModal
        items={modalItems}
        activeIndex={selectedIndex >= 0 ? selectedIndex : null}
        onClose={() => setSelectedId(null)}
        onSelectIndex={(idx) => {
          const item = filtered[idx];
          if (item) setSelectedId(item.id);
        }}
      />
      <IndexPagination
        currentPage={page}
        totalItems={filtered.length}
        pageSize={pageSize}
        onPageChange={setPage}
        onPageSizeChange={setPageSize}
        itemLabel="RECORDS"
      />
    </div>
  );
}


