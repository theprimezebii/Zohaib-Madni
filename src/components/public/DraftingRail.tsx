"use client";

import { useEffect, useState } from "react";

const SECTIONS = [
  { id: "hero", num: "01", label: "HERO" },
  { id: "console", num: "02", label: "CONSOLE" },
  { id: "arch", num: "03", label: "ARCH" },
  { id: "work", num: "04", label: "WORK" },
  { id: "log", num: "05", label: "LOG" },
];

export function DraftingRail() {
  const [active, setActive] = useState("hero");

  useEffect(() => {
    const onScroll = () => {
      const scrollPos = window.scrollY + 240;
      for (let i = SECTIONS.length - 1; i >= 0; i--) {
        const el = document.getElementById(SECTIONS[i].id);
        if (el && el.offsetTop <= scrollPos) {
          setActive(SECTIONS[i].id);
          break;
        }
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  function jumpTo(id: string) {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <aside
      className="print:hidden fixed left-4 top-1/2 z-30 hidden -translate-y-1/2 flex-col gap-2 xl:flex"
      aria-label="Section index"
    >
      {SECTIONS.map((s) => {
        const isCurrent = active === s.id;
        return (
          <button
            key={s.id}
            type="button"
            onClick={() => jumpTo(s.id)}
            className={`group flex items-center gap-2 font-mono text-[10px] font-bold tracking-widest transition ${
              isCurrent ? "text-[var(--zolf-accent)]" : "text-slate-400 hover:text-[#0f172a]"
            }`}
          >
            <span
              className={`h-[2px] transition-all ${
                isCurrent ? "w-6 bg-[var(--zolf-accent)]" : "w-3 bg-slate-300 group-hover:w-5 group-hover:bg-[#0f172a]"
              }`}
            />
            <span>{s.num}</span>
            <span className={isCurrent ? "opacity-100" : "opacity-0 transition group-hover:opacity-100"}>
              {s.label}
            </span>
          </button>
        );
      })}
    </aside>
  );
}
