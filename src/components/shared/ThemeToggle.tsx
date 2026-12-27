"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "./ThemeProvider";

export function ThemeToggle({ className = "" }: { className?: string }) {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === "dark";

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
      className={`inline-flex items-center gap-1.5 border-2 border-[#0f172a] bg-white px-2.5 py-1.5 font-mono text-[10px] font-bold uppercase tracking-widest text-[#0f172a] transition hover:border-[var(--zolf-accent)] hover:text-[var(--zolf-accent)] dark:border-slate-600 dark:bg-[#0f172a] dark:text-slate-100 dark:hover:border-[var(--zolf-accent)] dark:hover:text-[var(--zolf-accent)] ${className}`}
    >
      {isDark ? (
        <>
          <Sun className="h-3.5 w-3.5 text-[var(--zolf-accent)]" />
          <span>Light</span>
        </>
      ) : (
        <>
          <Moon className="h-3.5 w-3.5 text-[var(--zolf-accent)]" />
          <span>Dark</span>
        </>
      )}
    </button>
  );
}
