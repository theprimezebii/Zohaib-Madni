"use client";

import { useState } from "react";
import { ArrowUpRight, ExternalLink } from "lucide-react";
import {
  RecordDetailModal,
  type DetailRecord,
} from "@/components/public/RecordDetailModal";

interface AboutRecordGridProps {
  items: DetailRecord[];
  columns?: 2 | 3;
}

export function AboutRecordGrid({
  items,
  columns = 2,
}: AboutRecordGridProps) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const gridClass =
    columns === 3
      ? "grid gap-3 sm:grid-cols-2 lg:grid-cols-3"
      : "grid gap-4 md:grid-cols-2";

  return (
    <>
      <div className={gridClass}>
        {items.map((item, idx) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setActiveIndex(idx)}
            className="group flex h-full flex-col justify-between gap-3 border-2 border-[#0f172a] bg-white p-5 text-left shadow-[5px_5px_0_#0f172a] transition duration-200 hover:-translate-y-1 hover:border-[var(--zolf-accent)] hover:shadow-[6px_6px_0_var(--zolf-accent)] dark:border-slate-700 dark:bg-[#111827] dark:shadow-[5px_5px_0_var(--zolf-accent)]"
          >
            <div className="space-y-1.5">
              <div className="flex items-start justify-between gap-2 font-mono text-[10px] font-bold uppercase tracking-widest">
                <span className="text-[var(--zolf-accent)]">{item.category}</span>
                {item.meta && (
                  <span className="shrink-0 bg-slate-100 px-2 py-0.5 text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                    {item.meta}
                  </span>
                )}
              </div>

              <h3 className="text-lg font-black leading-snug text-[#0f172a] transition group-hover:text-[var(--zolf-accent)] dark:text-white">
                {item.title}
              </h3>

              {item.subtitle && (
                <p className="font-mono text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                  {item.subtitle}
                </p>
              )}

              {item.summary && (
                <p className="line-clamp-2 pt-1 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                  {item.summary}
                </p>
              )}
            </div>

            <div className="flex items-center justify-between border-t border-slate-200 pt-3 font-mono text-[10px] font-bold uppercase tracking-wider dark:border-slate-700">
              <span className="inline-flex items-center gap-1 text-slate-500 transition group-hover:text-[var(--zolf-accent)] dark:text-slate-400">
                Open Details
                <ArrowUpRight className="h-3 w-3" />
              </span>
              {item.externalUrl && (
                <span className="inline-flex items-center gap-1 text-[var(--zolf-accent)]">
                  Verified
                  <ExternalLink className="h-3 w-3" />
                </span>
              )}
            </div>
          </button>
        ))}
      </div>

      <RecordDetailModal
        items={items}
        activeIndex={activeIndex}
        onClose={() => setActiveIndex(null)}
        onSelectIndex={setActiveIndex}
      />
    </>
  );
}
