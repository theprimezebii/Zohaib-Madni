"use client";


import { useEffect, useMemo, useRef, useState } from "react";
import { ChevronDown } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export interface MatrixSkillItem {
  _id: string;
  name: string;
  category: string;
  level: number;
  order: number;
}

export function AboutMatrix({ items }: { items: MatrixSkillItem[] }) {
  const [filter, setFilter] = useState("ALL");
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  useEffect(() => { const onDoc = (e: MouseEvent) => { if (menuRef.current && !menuRef.current.contains(e.target as Node)) setMenuOpen(false); }; document.addEventListener("mousedown", onDoc); return () => document.removeEventListener("mousedown", onDoc); }, []);

  const domains = useMemo(() => {
    const unique = Array.from(
      new Set(items.map((s) => (s.category || "OTHER").toUpperCase()))
    );
    return ["ALL", ...unique];
  }, [items]);

  const filtered = useMemo(() => {
    if (filter === "ALL") return items;
    return items.filter((s) => (s.category || "").toUpperCase() === filter);
  }, [items, filter]);

  return (
    <div className="space-y-4">
      {/* Compact filter bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
                <div ref={menuRef} className="relative min-w-0 flex-1 sm:hidden">
          <button
            type="button"
            onClick={() => setMenuOpen((v) => !v)}
            aria-expanded={menuOpen}
            className="flex w-full items-center justify-between gap-2 border-2 border-[#0f172a] bg-white px-3 py-1.5 font-mono text-[10px] font-bold uppercase tracking-widest text-[#0f172a] transition hover:border-[var(--zolf-accent)] dark:border-slate-700 dark:bg-[#111827] dark:text-slate-100"
          >
            <span className="truncate">{filter}</span>
            <ChevronDown className={`h-3.5 w-3.5 shrink-0 text-[var(--zolf-accent)] transition-transform ${menuOpen ? "rotate-180" : ""}`} />
          </button>
          {menuOpen && (
            <div className="absolute left-0 right-0 z-30 mt-1 border-2 border-[#0f172a] bg-white shadow-[4px_4px_0_#0f172a] dark:border-slate-700 dark:bg-[#111827] dark:shadow-[4px_4px_0_var(--zolf-accent)]">
              {domains.map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => { setFilter(d); setMenuOpen(false); }}
                  className={`block w-full px-3 py-2 text-left font-mono text-[10px] font-bold uppercase tracking-widest transition ${
                    filter === d ? "bg-[var(--zolf-accent)] text-white" : "text-[#0f172a] hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
                  }`}
                >
                  {d}
                </button>
              ))}
            </div>
          )}
        </div>
          <div className="hidden flex-wrap gap-1.5 sm:flex">
            {domains.map((d) => {
              const active = filter === d;
              return (
                <button
                  key={d}
                  type="button"
                  onClick={() => setFilter(d)}
                  className={`border-2 px-2.5 py-1 font-mono text-[10px] font-bold uppercase tracking-widest transition ${
                    active
                      ? "border-[var(--zolf-accent)] bg-[var(--zolf-accent)] text-white"
                      : "border-[#0f172a] bg-white text-[#0f172a] hover:border-[var(--zolf-accent)] hover:text-[var(--zolf-accent)] dark:border-slate-700 dark:bg-[#111827] dark:text-slate-300 dark:hover:border-[var(--zolf-accent)]"
                  }`}
                >
                  {d}
                </button>
              );
            })}
          </div>

        <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-slate-500 dark:text-slate-400">
          {String(filtered.length).padStart(2, "0")} MODULES
        </span>
      </div>

      {/* Compact 4-column animated skill grid */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <AnimatePresence mode="popLayout">
          {filtered.map((skill, idx) => {
            const pct = Math.min(100, Math.max(0, skill.level || 80));
            const prefix = (skill.category || "MOD").slice(0, 3).toUpperCase();
            const code = `${prefix}-${String(idx + 1).padStart(2, "0")}`;
            const tier = pct >= 85 ? "CORE" : "PROFICIENT";

            return (
              <motion.div
                key={skill._id || code}
                layout
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.2, delay: idx * 0.03 }}
                className="group relative flex flex-col justify-between gap-3 border-2 border-[#0f172a] bg-white p-3.5 transition duration-200 hover:-translate-y-1 hover:border-[var(--zolf-accent)] hover:shadow-[4px_4px_0_var(--zolf-accent)] dark:border-slate-800 dark:bg-[#111827]"
              >
                <span className="pointer-events-none absolute right-1.5 top-1.5 h-2 w-2 border-r-2 border-t-2 border-transparent transition group-hover:border-[var(--zolf-accent)]" />

                <div className="space-y-1">
                  <div className="flex items-center justify-between font-mono text-[9px] font-bold uppercase tracking-widest">
                    <span className="text-[var(--zolf-accent)]">{code}</span>
                    <span className="text-slate-400">{tier}</span>
                  </div>
                  <h3 className="text-sm font-black leading-tight text-[#0f172a] transition group-hover:text-[var(--zolf-accent)] dark:text-white">
                    {skill.name}
                  </h3>
                  <p className="font-mono text-[9px] uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    {skill.category}
                  </p>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </div>
  );
}




