"use client";

import { useRef } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface IndexPaginationProps {
  currentPage: number;
  totalItems: number;
  pageSize: number;
  pageSizeOptions?: number[];
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
  itemLabel?: string;
}

function getPageNumbers(current: number, total: number): (number | "...")[] {
  if (total <= 5) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }
  const pages: (number | "...")[] = [1];
  if (current > 3) pages.push("...");

  const start = Math.max(2, current - 1);
  const end = Math.min(total - 1, current + 1);
  for (let i = start; i <= end; i++) {
    pages.push(i);
  }

  if (current < total - 2) pages.push("...");
  pages.push(total);
  return pages;
}

export function IndexPagination({
  currentPage,
  totalItems,
  pageSize,
  pageSizeOptions = [6, 9, 12],
  onPageChange,
  onPageSizeChange,
  itemLabel = "ITEMS",
}: IndexPaginationProps) {
  const barRef = useRef<HTMLDivElement>(null);
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const safePage = Math.min(Math.max(1, currentPage), totalPages);
  const start = totalItems === 0 ? 0 : (safePage - 1) * pageSize + 1;
  const end = Math.min(totalItems, safePage * pageSize);

  const scrollToTopOfSection = () => {
    const parent = barRef.current?.parentElement;
    if (!parent) return;
    const y = parent.getBoundingClientRect().top + window.scrollY - 96;
    window.scrollTo({ top: Math.max(0, y), behavior: "smooth" });
  };

  const handlePageChange = (nextPage: number) => {
    const clamped = Math.min(Math.max(1, nextPage), totalPages);
    if (clamped === safePage) return;
    onPageChange(clamped);
    scrollToTopOfSection();
  };

  const handlePageSizeChange = (size: number) => {
    if (size === pageSize) return;
    onPageSizeChange(size);
    onPageChange(1);
    scrollToTopOfSection();
  };

  if (totalItems === 0) return null;

  const pages = getPageNumbers(safePage, totalPages);

  return (
    <div
      ref={barRef}
      className="mt-8 flex flex-col gap-4 border-2 border-[#0f172a] bg-white px-4 py-3 font-mono text-[11px] uppercase tracking-wider shadow-[4px_4px_0_#0f172a] sm:flex-row sm:items-center sm:justify-between dark:border-slate-700 dark:bg-[#0b1120] dark:shadow-[4px_4px_0_var(--zolf-accent)]"
    >
      {/* Left: Range readout + 6 / 9 / 12 toggle */}
      <div className="flex flex-wrap items-center justify-between gap-3 sm:justify-start">
        <span className="inline-flex items-center gap-1.5 text-[10px] font-bold text-slate-600 dark:text-slate-300">
          <span className="h-1.5 w-1.5 bg-[var(--zolf-accent)]" />
          {String(start).padStart(2, "0")}&ndash;{String(end).padStart(2, "0")}
          <span className="text-slate-400 dark:text-slate-500">/</span>
          {String(totalItems).padStart(2, "0")} {itemLabel}
        </span>

        <div className="inline-flex items-center gap-1.5">
          <span className="text-[9px] font-bold text-slate-400 dark:text-slate-500">
            PER PAGE
          </span>
          <div className="inline-flex border-2 border-[#0f172a] bg-slate-50 dark:border-slate-700 dark:bg-[#111827]">
            {pageSizeOptions.map((size) => {
              const active = pageSize === size;
              return (
                <button
                  key={size}
                  type="button"
                  aria-pressed={active}
                  onClick={() => handlePageSizeChange(size)}
                  className={`min-w-[30px] border-r-2 border-[#0f172a] px-2 py-1 text-[10px] font-bold transition last:border-r-0 dark:border-slate-700 ${
                    active
                      ? "bg-[var(--zolf-accent)] text-[#0f172a]"
                      : "text-slate-600 hover:bg-slate-200 hover:text-[#0f172a] dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
                  }`}
                >
                  {size}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Right: Prev / Numbered Pages / Next */}
      {totalPages > 1 && (
        <nav
          aria-label="Pagination"
          className="inline-flex items-center justify-center gap-1.5 sm:justify-end"
        >
          <button
            type="button"
            disabled={safePage === 1}
            onClick={() => handlePageChange(safePage - 1)}
            aria-label="Previous page"
            className="inline-flex h-8 items-center gap-1 border-2 border-[#0f172a] bg-white px-2.5 text-[10px] font-bold text-[#0f172a] transition hover:border-[var(--zolf-accent)] hover:text-[var(--zolf-accent)] disabled:cursor-not-allowed disabled:opacity-35 dark:border-slate-700 dark:bg-[#111827] dark:text-slate-200 dark:hover:border-[var(--zolf-accent)] dark:hover:text-[var(--zolf-accent)]"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">PREV</span>
          </button>

          <div className="inline-flex items-center gap-1">
            {pages.map((p, idx) =>
              p === "..." ? (
                <span
                  key={`ellipsis-${idx}`}
                  className="px-1.5 text-[10px] font-bold text-slate-400 dark:text-slate-500"
                >
                  &hellip;
                </span>
              ) : (
                <button
                  key={p}
                  type="button"
                  aria-current={p === safePage ? "page" : undefined}
                  onClick={() => handlePageChange(p)}
                  className={`inline-flex h-8 min-w-[32px] items-center justify-center border-2 px-2 text-[10px] font-bold transition ${
                    p === safePage
                      ? "border-[#0f172a] bg-[var(--zolf-accent)] text-[#0f172a] shadow-[2px_2px_0_#0f172a] dark:border-[var(--zolf-accent)] dark:shadow-none"
                      : "border-[#0f172a] bg-white text-[#0f172a] hover:border-[var(--zolf-accent)] hover:text-[var(--zolf-accent)] dark:border-slate-700 dark:bg-[#111827] dark:text-slate-300 dark:hover:border-[var(--zolf-accent)] dark:hover:text-[var(--zolf-accent)]"
                  }`}
                >
                  {String(p).padStart(2, "0")}
                </button>
              )
            )}
          </div>

          <button
            type="button"
            disabled={safePage === totalPages}
            onClick={() => handlePageChange(safePage + 1)}
            aria-label="Next page"
            className="inline-flex h-8 items-center gap-1 border-2 border-[#0f172a] bg-white px-2.5 text-[10px] font-bold text-[#0f172a] transition hover:border-[var(--zolf-accent)] hover:text-[var(--zolf-accent)] disabled:cursor-not-allowed disabled:opacity-35 dark:border-slate-700 dark:bg-[#111827] dark:text-slate-200 dark:hover:border-[var(--zolf-accent)] dark:hover:text-[var(--zolf-accent)]"
          >
            <span className="hidden sm:inline">NEXT</span>
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </nav>
      )}
    </div>
  );
}