"use client";

import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, ExternalLink, X } from "lucide-react";
import { BlueprintVisual } from "@/components/public/BlueprintVisual";

export interface DetailRecord {
  id: string;
  title: string;
  subtitle?: string;
  category: string;
  meta?: string;
  summary?: string;
  highlights?: string[];
  images?: string[];
  externalUrl?: string;
  externalLabel?: string;
  secondaryUrl?: string;
  secondaryLabel?: string;
}

interface RecordDetailModalProps {
  items: DetailRecord[];
  activeIndex: number | null;
  onClose: () => void;
  onSelectIndex: (index: number) => void;
}

export function RecordDetailModal({
  items,
  activeIndex,
  onClose,
  onSelectIndex,
}: RecordDetailModalProps) {
  const [imgIndex, setImgIndex] = useState(0);

  useEffect(() => {
    setImgIndex(0);
  }, [activeIndex]);

  useEffect(() => {
    if (activeIndex === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowLeft" && items.length > 1) {
        onSelectIndex((activeIndex - 1 + items.length) % items.length);
      }
      if (e.key === "ArrowRight" && items.length > 1) {
        onSelectIndex((activeIndex + 1) % items.length);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [activeIndex, items.length, onClose, onSelectIndex]);

  if (activeIndex === null || !items[activeIndex]) return null;

  const item = items[activeIndex];
  const validImages = (item.images || []).filter(Boolean);
  const currentImage = validImages[imgIndex] || undefined;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0f172a]/80 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="relative flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden border-2 border-[#0f172a] bg-white shadow-[8px_8px_0_#0f172a] dark:border-slate-700 dark:bg-[#0b1120] dark:shadow-[8px_8px_0_#000]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b-2 border-[#0f172a] px-5 py-3 dark:border-slate-700">
          <div className="font-mono text-[10px] font-bold uppercase tracking-widest text-[var(--zolf-accent)]">
            {item.category} // {String(activeIndex + 1).padStart(2, "0")} OF{" "}
            {String(items.length).padStart(2, "0")}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="border border-slate-300 p-1 text-slate-600 transition hover:border-[var(--zolf-accent)] hover:text-[var(--zolf-accent)] dark:border-slate-700 dark:text-slate-300"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="overflow-y-auto">
          <div className="relative">
            <BlueprintVisual
              title={item.title}
              category={item.category}
              imageUrl={currentImage}
              index={activeIndex}
            />
            {validImages.length > 1 && (
              <div className="absolute inset-x-0 bottom-2 flex items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setImgIndex((i) => (i - 1 + validImages.length) % validImages.length)
                  }
                  className="inline-flex items-center border border-[#0f172a] bg-white/90 px-2 py-1 font-mono text-[10px] font-bold uppercase text-[#0f172a] hover:border-[var(--zolf-accent)] hover:text-[var(--zolf-accent)] dark:bg-[#0b1120]/90 dark:text-white"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                  Prev Img
                </button>
                <span className="border border-[#0f172a] bg-white/90 px-2 py-1 font-mono text-[10px] font-bold text-[#0f172a] dark:bg-[#0b1120]/90 dark:text-white">
                  {imgIndex + 1} / {validImages.length}
                </span>
                <button
                  type="button"
                  onClick={() => setImgIndex((i) => (i + 1) % validImages.length)}
                  className="inline-flex items-center border border-[#0f172a] bg-white/90 px-2 py-1 font-mono text-[10px] font-bold uppercase text-[#0f172a] hover:border-[var(--zolf-accent)] hover:text-[var(--zolf-accent)] dark:bg-[#0b1120]/90 dark:text-white"
                >
                  Next Img
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            )}
          </div>

          <div className="space-y-4 p-6">
            <div>
              {item.meta && (
                <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  {item.meta}
                </p>
              )}
              <h3 className="mt-1 text-2xl font-bold tracking-tight text-[#0f172a] dark:text-white">
                {item.title}
              </h3>
              {item.subtitle && (
                <p className="mt-1 font-mono text-xs font-semibold text-[var(--zolf-accent)]">
                  {item.subtitle}
                </p>
              )}
            </div>

            {item.summary && (
              <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                {item.summary}
              </p>
            )}

            {item.highlights && item.highlights.length > 0 && (
              <ul className="space-y-1.5 border-t border-slate-200 pt-4 text-sm text-slate-700 dark:border-slate-700 dark:text-slate-300">
                {item.highlights.map((h, i) => (
                  <li key={i} className="flex gap-2">
                    <span className="font-mono text-[var(--zolf-accent)]">â†’</span>
                    <span>{h}</span>
                  </li>
                ))}
              </ul>
            )}

            <div className="flex flex-wrap items-center gap-2.5">
              {item.externalUrl && (
              <a
                href={item.externalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 border-2 border-[#0f172a] bg-[#0f172a] px-4 py-2 font-mono text-[11px] font-bold uppercase tracking-widest text-white transition hover:border-[var(--zolf-accent)] hover:bg-[var(--zolf-accent)]"
              >
                {item.externalLabel || "View Credential"}
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            )}
              {item.secondaryUrl && (
                <a
                  href={item.secondaryUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 border-2 border-[#0f172a] bg-white px-4 py-2 font-mono text-xs font-bold uppercase tracking-widest text-[#0f172a] transition hover:border-[var(--zolf-accent)] hover:text-[var(--zolf-accent)] dark:border-slate-600 dark:bg-[#0b1120] dark:text-white dark:hover:border-[var(--zolf-accent)] dark:hover:text-[var(--zolf-accent)]"
                >
                  {item.secondaryLabel || "View Code"}
                </a>
              )}
            </div>
          </div>
        </div>

        {items.length > 1 && (
          <div className="flex items-center justify-between border-t-2 border-[#0f172a] px-5 py-3 dark:border-slate-700">
            <button
              type="button"
              onClick={() => onSelectIndex((activeIndex - 1 + items.length) % items.length)}
              className="inline-flex items-center gap-1 border border-slate-300 px-3 py-1.5 font-mono text-[11px] font-bold uppercase tracking-wider text-slate-700 transition hover:border-[var(--zolf-accent)] hover:text-[var(--zolf-accent)] dark:border-slate-700 dark:text-slate-200"
            >
              <ChevronLeft className="h-4 w-4" />
              Previous
            </button>
            <button
              type="button"
              onClick={() => onSelectIndex((activeIndex + 1) % items.length)}
              className="inline-flex items-center gap-1 border border-slate-300 px-3 py-1.5 font-mono text-[11px] font-bold uppercase tracking-wider text-slate-700 transition hover:border-[var(--zolf-accent)] hover:text-[var(--zolf-accent)] dark:border-slate-700 dark:text-slate-200"
            >
              Next
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
