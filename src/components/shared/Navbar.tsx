"use client";


import { NexusLogo } from "@/components/brand/NexusLogo";
import { ShellSwitchButton } from "@/components/public/ShellSwitchOverlay";


import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Menu, X, ArrowUpRight } from "lucide-react";
import { AnimatePresence, motion, useScroll, useSpring } from "framer-motion";
import { PUBLIC_NAV, SITE_CONFIG } from "@/lib/config/site";
import { CommandPalette } from "@/components/public/CommandPalette";
import { ThemeToggle } from "@/components/shared/ThemeToggle";

export function Navbar({
  brandTitle,
  navLinks,
}: {
  brandTitle?: string;
  email?: string;
  navLinks?: { code?: string; label: string; href: string }[];
}) {
  const activeNav = navLinks && navLinks.length > 0 ? navLinks : PUBLIC_NAV;
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 300,
    damping: 35,
    restDelta: 0.001,
  });

  function isActive(href: string) {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  return (
    <header className="print:hidden fixed inset-x-0 top-0 z-50 border-b-2 border-[#0f172a] bg-white/95 backdrop-blur-md transition-colors dark:border-slate-700 dark:bg-[#0b1120]/95">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        {/* Brand */}
        <Link
          href="/"
          className="group flex shrink-0 items-center gap-2.5 font-mono text-sm font-black uppercase tracking-tight text-[#0f172a] dark:text-white"
        >
          <span className="inline-block h-2.5 w-2.5 bg-[var(--zolf-accent)] transition-transform group-hover:rotate-45" />
          <NexusLogo size="md" showWordmark={true} />
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-1 md:flex" aria-label="Main navigation">
          {activeNav.map((item, idx) => {
            const active = isActive(item.href);
            return (
              <Link
                key={`${item.code || item.label}-${idx}`}
                href={item.href}
                className={`relative px-3 py-1.5 font-mono text-[11px] font-bold uppercase tracking-widest transition ${
                  active
                    ? "bg-[#0f172a] text-white dark:bg-[var(--zolf-accent)] dark:text-white"
                    : "text-slate-600 hover:bg-slate-100 hover:text-[#0f172a] dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
</nav>

        {/* Right Controls */}
        <div className="flex shrink-0 items-center gap-2">
          <ThemeToggle />
          <div className="hidden sm:block">
            <CommandPalette />
          </div>
          <Link
            href="/contact"
            className="hidden items-center gap-1.5 border-2 border-[#0f172a] bg-[var(--zolf-accent)] px-3 py-1.5 font-mono text-[10px] font-black uppercase tracking-widest text-white shadow-[3px_3px_0_#0f172a] transition hover:-translate-y-0.5 hover:bg-[var(--zolf-accent-hover)] sm:inline-flex dark:border-[var(--zolf-accent)] dark:shadow-[3px_3px_0_#ffffff]"
          >
            <span>Hire</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>

          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-label={open ? "Close menu" : "Open menu"}
            className="inline-flex h-9 w-9 items-center justify-center border-2 border-[#0f172a] bg-white text-[#0f172a] transition hover:border-[var(--zolf-accent)] hover:text-[var(--zolf-accent)] md:hidden dark:border-slate-700 dark:bg-[#111827] dark:text-slate-100"
          >
            {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Scroll Progress Bar */}
      <motion.div
        style={{ scaleX }}
        className="h-[2px] origin-left bg-[var(--zolf-accent)]"
      />

      {/* Mobile Drawer */}
      <AnimatePresence>
        {open && (
          <motion.nav
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden border-t-2 border-[#0f172a] bg-white md:hidden dark:border-slate-700 dark:bg-[#0b1120]"
            aria-label="Mobile navigation"
          >
            <div className="space-y-1 p-4">
              {activeNav.map((item, idx) => {
                const active = isActive(item.href);
                return (
                  <Link
                    key={`${item.code || item.label}-${idx}`}
                    href={item.href}
                    onClick={() => setOpen(false)}
                    className={`flex items-center justify-between border-2 px-3 py-2.5 font-mono text-xs font-bold uppercase tracking-widest transition ${
                      active
                        ? "border-[var(--zolf-accent)] bg-[var(--zolf-accent)] text-white"
                        : "border-transparent text-[#0f172a] hover:border-[#0f172a] hover:bg-slate-50 dark:text-slate-200 dark:hover:border-slate-700 dark:hover:bg-slate-900"
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <span className={active ? "text-white/80" : "text-[var(--zolf-accent)]"}>
                        {String(idx).padStart(2, "0")}
                      </span>
                      {item.label}
                    </span>
                    <ArrowUpRight className="h-3.5 w-3.5 opacity-70" />
                  </Link>
                );
              })}

              <div className="pt-2">
                <Link
                  href="/contact"
                  onClick={() => setOpen(false)}
                  className="flex w-full items-center justify-center gap-2 border-2 border-[#0f172a] bg-[#0f172a] px-4 py-2.5 font-mono text-[11px] font-black uppercase tracking-widest text-white transition hover:bg-[var(--zolf-accent)] dark:border-[var(--zolf-accent)]"
                >
                  <span>Initiate Dispatch</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}

