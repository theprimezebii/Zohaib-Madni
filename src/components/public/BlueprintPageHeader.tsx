"use client";


import { useState, type ReactNode } from "react";
import { motion } from "framer-motion";
import { ScrambleText } from "@/components/public/ScrambleText";

interface BlueprintPageHeaderProps {
  index: string;
  tag: string;
  title: string;
  description: string;
  rightSlot?: ReactNode;
}

export function BlueprintPageHeader({
  index,
  tag,
  title,
  description,
  rightSlot,
}: BlueprintPageHeaderProps) {
  const [pos, setPos] = useState({ x: 50, y: 50 });
  const [hovered, setHovered] = useState(false);

  function handleMove(e: React.MouseEvent<HTMLElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    setPos({
      x: ((e.clientX - rect.left) / rect.width) * 100,
      y: ((e.clientY - rect.top) / rect.height) * 100,
    });
  }

  return (
    <div className="eid-hero-shell relative"><motion.header
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      onMouseMove={handleMove}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className="relative overflow-hidden border-2 border-[#0f172a] bg-white p-6 shadow-[6px_6px_0_#0f172a] transition-colors sm:p-8 dark:border-slate-700 dark:bg-[#0b1120] dark:shadow-[6px_6px_0_var(--zolf-accent)]"
    >
      {/* Subtle blueprint grid */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.06] dark:opacity-[0.1]"
        style={{
          backgroundImage:
            "linear-gradient(to right, currentColor 1px, transparent 1px), linear-gradient(to bottom, currentColor 1px, transparent 1px)",
          backgroundSize: "32px 32px",
        }}
      />

      {/* Cursor-tracking spotlight */}
      <div
        className="pointer-events-none absolute inset-0 transition-opacity duration-300"
        style={{
          opacity: hovered ? 1 : 0.4,
          background: `radial-gradient(420px circle at ${pos.x}% ${pos.y}%, var(--zolf-accent-soft, rgba(255,77,0,0.12)), transparent 65%)`,
        }}
      />

      {/* Corner registration marks */}
      <span className="pointer-events-none absolute left-2 top-2 h-2.5 w-2.5 border-l-2 border-t-2 border-[var(--zolf-accent)]" />
      <span className="pointer-events-none absolute right-2 top-2 h-2.5 w-2.5 border-r-2 border-t-2 border-[var(--zolf-accent)]" />
      <span className="pointer-events-none absolute bottom-2 left-2 h-2.5 w-2.5 border-b-2 border-l-2 border-[var(--zolf-accent)]" />
      <span className="pointer-events-none absolute bottom-2 right-2 h-2.5 w-2.5 border-b-2 border-r-2 border-[var(--zolf-accent)]" />

      <div className="relative z-10 flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-3">
          <div className="inline-flex items-center gap-2 border border-[var(--zolf-accent)]/40 bg-[var(--zolf-accent)]/10 px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[var(--zolf-accent)]">
            <span>{index}</span>
            <span className="opacity-50">//</span>
            <span>{tag}</span>
          </div>

          <h1 className="text-3xl font-black uppercase tracking-tight text-[#0f172a] sm:text-4xl dark:text-white">
            <ScrambleText text={title} />
            <span className="ml-1 inline-block h-[0.82em] w-2 translate-y-[0.06em] animate-pulse bg-[var(--zolf-accent)]" />
          </h1>

          <p className="max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-300">
            {description}
          </p>
        </div>

        {rightSlot && <div className="shrink-0">{rightSlot}</div>}
      </div>
    </motion.header></div>
  );
}





