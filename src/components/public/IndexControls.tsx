"use client";

import { useEffect, useRef, useState } from "react";
import {
  Search,
  LayoutGrid,
  List,
  ChevronDown,
  SearchX,
  RotateCcw,
} from "lucide-react";

export interface SortOption {
  value: string;
  label: string;
}

export interface IndexToolbarProps {
  filterLabel?: string;
  categories: string[];
  activeCategory: string;
  onCategoryChange: (value: string) => void;

  sortOptions?: SortOption[];
  activeSort?: string;
  onSortChange?: (value: string) => void;

  view?: "GRID" | "SPEC";
  onViewChange?: (view: "GRID" | "SPEC") => void;

  searchValue: string;
  onSearchChange: (value: string) => void;
  searchPlaceholder?: string;
  onSearchSubmit?: (e: React.FormEvent) => void;

  totalCount?: number;
  countLabel?: string;
}

export function IndexToolbar({
  filterLabel = "Cat",
  categories,
  activeCategory,
  onCategoryChange,
  sortOptions,
  activeSort,
  onSortChange,
  view,
  onViewChange,
  searchValue,
  onSearchChange,
  searchPlaceholder = "Search...",
  onSearchSubmit,
}: IndexToolbarProps) {
  const [sortOpen, setSortOpen] = useState(false);
  const [catOpen, setCatOpen] = useState(false);
  const sortRef = useRef<HTMLDivElement>(null);
  const catRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (catRef.current && !catRef.current.contains(e.target as Node)) {
        setCatOpen(false);
      }
      if (sortRef.current && !sortRef.current.contains(e.target as Node)) {
        setSortOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  const currentSortLabel =
    sortOptions?.find((o) => o.value === activeSort)?.label ?? "Sort";

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (onSearchSubmit) onSearchSubmit(e);
  }

  return (
    <div className="sticky top-16 z-30 space-y-3 border-2 border-[#0f172a] bg-white/95 p-3.5 shadow-[5px_5px_0_#0f172a] backdrop-blur-sm dark:border-slate-700 dark:bg-[#111827]/95 dark:shadow-[5px_5px_0_var(--zolf-accent)]">
      {/* Row 1: Category Chips (Left) + Sort & Grid/Spec Toggle (Right) */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
<div className="hidden flex-wrap items-center gap-1.5 sm:flex">
          <span className="mr-1 font-mono text-[10px] font-bold uppercase tracking-widest text-slate-400">
            {filterLabel}
          </span>
          {categories.map((cat) => {
            const active = activeCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => onCategoryChange(cat)}
                className={`border-2 px-2.5 py-1 font-mono text-[10px] font-bold uppercase tracking-widest transition ${
                  active
                    ? "border-[var(--zolf-accent)] bg-[var(--zolf-accent)] text-white"
                    : "border-[#0f172a] bg-white text-[#0f172a] hover:border-[var(--zolf-accent)] hover:text-[var(--zolf-accent)] dark:border-slate-700 dark:bg-[#0b1120] dark:text-slate-300 dark:hover:border-[var(--zolf-accent)]"
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div ref={catRef} className="relative min-w-0 flex-1 sm:hidden">
            <button
              type="button"
              onClick={() => setCatOpen((v) => !v)}
              aria-expanded={catOpen}
              className="flex w-full items-center justify-between gap-2 border-2 border-[#0f172a] bg-slate-50 px-3 py-1.5 font-mono text-[10px] font-bold uppercase tracking-widest text-[#0f172a] transition hover:border-[var(--zolf-accent)] dark:border-slate-700 dark:bg-[#0b1120] dark:text-slate-100 dark:hover:border-[var(--zolf-accent)]"
            >
              <span className="truncate">
                <span className="mr-1.5 text-slate-400">{filterLabel}:</span>
                {activeCategory}
              </span>
              <ChevronDown className={`h-3.5 w-3.5 shrink-0 text-[var(--zolf-accent)] transition-transform ${catOpen ? "rotate-180" : ""}`} />
            </button>
            {catOpen && (
              <div className="absolute left-0 right-0 z-40 mt-1 max-h-60 overflow-y-auto border-2 border-[#0f172a] bg-white shadow-[4px_4px_0_#0f172a] dark:border-slate-700 dark:bg-[#111827] dark:shadow-[4px_4px_0_var(--zolf-accent)]">
                {categories.map((cat) => {
                  const active = activeCategory === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => {
                        onCategoryChange(cat);
                        setCatOpen(false);
                      }}
                      className={`block w-full px-3 py-2 text-left font-mono text-[10px] font-bold uppercase tracking-widest transition ${
                        active
                          ? "bg-[var(--zolf-accent)] text-white"
                          : "text-[#0f172a] hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
                      }`}
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
          {sortOptions && sortOptions.length > 0 && onSortChange && (
            <div ref={sortRef} className="relative">
              <button
                type="button"
                onClick={() => setSortOpen((v) => !v)}
                className="inline-flex items-center gap-2 border-2 border-[#0f172a] bg-slate-50 px-3 py-1.5 font-mono text-[10px] font-bold uppercase tracking-widest text-[#0f172a] transition hover:border-[var(--zolf-accent)] dark:border-slate-700 dark:bg-[#0b1120] dark:text-slate-200 dark:hover:border-[var(--zolf-accent)]"
              >
                {currentSortLabel}
                <ChevronDown className="h-3.5 w-3.5 text-[var(--zolf-accent)]" />
              </button>
              {sortOpen && (
                <div className="absolute right-0 z-30 mt-1 min-w-[160px] border-2 border-[#0f172a] bg-white shadow-[4px_4px_0_#0f172a] dark:border-slate-700 dark:bg-[#111827] dark:shadow-[4px_4px_0_var(--zolf-accent)]">
                  {sortOptions.map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => {
                        onSortChange(opt.value);
                        setSortOpen(false);
                      }}
                      className={`block w-full px-3 py-2 text-left font-mono text-[10px] font-bold uppercase tracking-widest transition ${
                        opt.value === activeSort
                          ? "bg-[var(--zolf-accent)] text-white"
                          : "text-[#0f172a] hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-[#0b1120]"
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {view && onViewChange && (
            <div className="inline-flex border-2 border-[#0f172a] dark:border-slate-700">
              <button
                type="button"
                onClick={() => onViewChange("GRID")}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 font-mono text-[10px] font-bold uppercase tracking-widest transition ${
                  view === "GRID"
                    ? "bg-[var(--zolf-accent)] text-white"
                    : "bg-white text-[#0f172a] hover:text-[var(--zolf-accent)] dark:bg-[#0b1120] dark:text-slate-300"
                }`}
              >
                <LayoutGrid className="h-3.5 w-3.5" />
                Grid
              </button>
              <button
                type="button"
                onClick={() => onViewChange("SPEC")}
                className={`inline-flex items-center gap-1.5 border-l-2 border-[#0f172a] px-3 py-1.5 font-mono text-[10px] font-bold uppercase tracking-widest transition dark:border-slate-700 ${
                  view === "SPEC"
                    ? "bg-[var(--zolf-accent)] text-white"
                    : "bg-white text-[#0f172a] hover:text-[var(--zolf-accent)] dark:bg-[#0b1120] dark:text-slate-300"
                }`}
              >
                <List className="h-3.5 w-3.5" />
                Spec
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Row 2: Full-Width Bottom Search Bar with Search Button */}
      <form onSubmit={handleSubmit} className="flex w-full gap-2">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchValue}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={searchPlaceholder}
            className="w-full border-2 border-[#0f172a] bg-slate-50 py-2 pl-9 pr-3 font-mono text-xs text-[#0f172a] outline-none transition focus:border-[var(--zolf-accent)] dark:border-slate-700 dark:bg-[#0b1120] dark:text-white dark:focus:border-[var(--zolf-accent)]"
          />
        </div>
        <button
          type="submit"
          className="inline-flex shrink-0 items-center gap-2 border-2 border-[#0f172a] bg-[#0f172a] px-5 py-2 font-mono text-[10px] font-bold uppercase tracking-widest text-white transition hover:border-[var(--zolf-accent)] hover:bg-[var(--zolf-accent)] dark:border-[var(--zolf-accent)] dark:bg-[var(--zolf-accent)] dark:hover:bg-[var(--zolf-accent-hover)]"
        >
          <Search className="h-3.5 w-3.5" />
          Search
        </button>
      </form>
    </div>
  );
}

export interface EmptyStateProps {
  title: string;
  description?: string;
  onReset?: () => void;
  resetLabel?: string;
}

export function EmptyState({
  title,
  description = "Try another keyword or category.",
  onReset,
  resetLabel = "Reset Filters",
}: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 border-2 border-dashed border-[#0f172a]/30 bg-white px-6 py-14 text-center dark:border-slate-700 dark:bg-[#111827]">
      <div className="flex h-10 w-10 items-center justify-center border-2 border-[var(--zolf-accent)] bg-[var(--zolf-accent)]/10 text-[var(--zolf-accent)]">
        <SearchX className="h-5 w-5" />
      </div>
      <div className="space-y-1">
        <h3 className="font-mono text-sm font-black uppercase tracking-widest text-[#0f172a] dark:text-white">
          {title}
        </h3>
        <p className="text-xs text-slate-600 dark:text-slate-400">
          {description}
        </p>
      </div>
      {onReset && (
        <button
          type="button"
          onClick={onReset}
          className="mt-1 inline-flex items-center gap-1.5 border-2 border-[#0f172a] bg-[#0f172a] px-4 py-2 font-mono text-[10px] font-bold uppercase tracking-widest text-white transition hover:border-[var(--zolf-accent)] hover:bg-[var(--zolf-accent)] dark:border-[var(--zolf-accent)] dark:bg-[var(--zolf-accent)] dark:hover:bg-[var(--zolf-accent-hover)]"
        >
          <RotateCcw className="h-3 w-3" />
          {resetLabel}
        </button>
      )}
    </div>
  );
}



