"use client";

import { type MouseEvent, type ReactNode, useState } from "react";
import { motion } from "framer-motion";

export function HeroSpotlight({ children }: { children: ReactNode }) {
  const [pos, setPos] = useState<{ x: number; y: number; active: boolean }>({
    x: 0,
    y: 0,
    active: false,
  });

  function handleMouseMove(e: MouseEvent<HTMLElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    setPos({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
      active: true,
    });
  }

  return (
    <motion.section
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      onMouseMove={handleMouseMove}
      onMouseLeave={() => setPos((prev) => ({ ...prev, active: false }))}
      className="group relative overflow-hidden border-2 border-[#0f172a] bg-white p-7 shadow-[8px_8px_0_#0f172a] transition-colors sm:p-10 dark:border-slate-700 dark:bg-[#0b1120] dark:shadow-[8px_8px_0_var(--zolf-accent)]"
    >
      {/* Base subtle blueprint grid */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.07] dark:opacity-[0.12]"
        style={{
          backgroundImage:
            "linear-gradient(to right, currentColor 1px, transparent 1px), linear-gradient(to bottom, currentColor 1px, transparent 1px)",
          backgroundSize: "32px 32px",
        }}
      />

      {/* Cursor-follow orange grid highlight */}
      <div
        className="pointer-events-none absolute inset-0 transition-opacity duration-200"
        style={{
          opacity: pos.active ? 1 : 0,
          backgroundImage:
            "linear-gradient(to right, var(--zolf-accent-soft, rgba(255,77,0,0.12)) 1px, transparent 1px), linear-gradient(to bottom, var(--zolf-accent-soft, rgba(255,77,0,0.12)) 1px, transparent 1px)",
          backgroundSize: "32px 32px",
          maskImage: `radial-gradient(260px circle at ${pos.x}px ${pos.y}px, black, transparent 78%)`,
          WebkitMaskImage: `radial-gradient(260px circle at ${pos.x}px ${pos.y}px, black, transparent 78%)`,
        }}
      />

      {/* Cursor-follow radial ambient glow */}
      <div
        className="pointer-events-none absolute inset-0 transition-opacity duration-200"
        style={{
          opacity: pos.active ? 1 : 0,
          background: `radial-gradient(380px circle at ${pos.x}px ${pos.y}px, var(--zolf-accent-soft, rgba(255,77,0,0.12)), transparent 68%)`,
        }}
      />

      {/* Corner registration marks */}
      <span className="pointer-events-none absolute left-2 top-2 h-3 w-3 border-l-2 border-t-2 border-[var(--zolf-accent)]" />
      <span className="pointer-events-none absolute right-2 top-2 h-3 w-3 border-r-2 border-t-2 border-[var(--zolf-accent)]" />
      <span className="pointer-events-none absolute bottom-2 left-2 h-3 w-3 border-b-2 border-l-2 border-[var(--zolf-accent)]" />
      <span className="pointer-events-none absolute bottom-2 right-2 h-3 w-3 border-b-2 border-r-2 border-[var(--zolf-accent)]" />

      <div className="relative z-10">{children}</div>
    </motion.section>
  );
}

