"use client";

import { useEffect, useState, useMemo, useRef } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import {
  Search,
  ArrowRight,
  FolderKanban,
  FileText,
  User,
  Mail,
  Images,
  Copy,
  Check,
  Printer,
  Command,
  Home,
} from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";

interface PaletteAction {
  id: string;
  group: string;
  label: string;
  hint: string;
  icon: "home" | "projects" | "about" | "blog" | "gallery" | "contact" | "copy" | "print";
  run: () => void;
}

export function CommandPalette() {
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [copied, setCopied] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  const actions: PaletteAction[] = useMemo(
    () => [
      { id: "nav-home", group: "Navigation", label: "Overview / Home", hint: "/", icon: "home", run: () => router.push("/") },
      { id: "nav-about", group: "Navigation", label: "Dossier / About & Certs", hint: "/about", icon: "about", run: () => router.push("/about") },
      { id: "nav-projects", group: "Navigation", label: "Projects Index", hint: "/projects", icon: "projects", run: () => router.push("/projects") },
      { id: "nav-blog", group: "Navigation", label: "Briefings / Blog Archive", hint: "/blog", icon: "blog", run: () => router.push("/blog") },
      { id: "nav-gallery", group: "Navigation", label: "Gallery", hint: "/gallery", icon: "gallery", run: () => router.push("/gallery") },
      { id: "nav-contact", group: "Navigation", label: "Direct Contact", hint: "/contact", icon: "contact", run: () => router.push("/contact") },
      {
        id: "act-email",
        group: "Quick Actions",
        label: copied ? "Email Copied!" : "Copy Email (theprimezebii@gmail.com)",
        hint: "CLIPBOARD",
        icon: "copy",
        run: () => {
          navigator.clipboard?.writeText("theprimezebii@gmail.com");
          setCopied(true);
          setTimeout(() => setCopied(false), 1600);
        },
      },
      {
        id: "act-print",
        group: "Quick Actions",
        label: "Print / Export PDF Dossier",
        hint: "CTRL+P",
        icon: "print",
        run: () => {
          setOpen(false);
          setTimeout(() => window.print(), 180);
        },
      },
    ],
    [router, copied]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return actions;
    return actions.filter(
      (a) =>
        a.label.toLowerCase().includes(q) ||
        a.group.toLowerCase().includes(q) ||
        a.hint.toLowerCase().includes(q)
    );
  }, [actions, query]);

  useEffect(() => {
    setSelectedIdx(0);
  }, [query, open]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((prev) => !prev);
      } else if (e.key === "Escape") {
        setOpen(false);
      } else if (open) {
        if (e.key === "ArrowDown") {
          e.preventDefault();
          setSelectedIdx((prev) => (prev + 1) % Math.max(1, filtered.length));
        } else if (e.key === "ArrowUp") {
          e.preventDefault();
          setSelectedIdx((prev) => (prev - 1 + Math.max(1, filtered.length)) % Math.max(1, filtered.length));
        } else if (e.key === "Enter" && filtered[selectedIdx]) {
          e.preventDefault();
          const item = filtered[selectedIdx];
          item.run();
          if (item.id !== "act-email") setOpen(false);
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, filtered, selectedIdx]);

  useEffect(() => {
    if (open) setTimeout(() => inputRef.current?.focus(), 40);
    else setQuery("");
  }, [open]);

  function renderIcon(icon: PaletteAction["icon"]) {
    switch (icon) {
      case "home": return <Home className="h-4 w-4" />;
      case "about": return <User className="h-4 w-4" />;
      case "projects": return <FolderKanban className="h-4 w-4" />;
      case "blog": return <FileText className="h-4 w-4" />;
      case "gallery": return <Images className="h-4 w-4" />;
      case "contact": return <Mail className="h-4 w-4" />;
      case "copy": return copied ? <Check className="h-4 w-4 text-emerald-500" /> : <Copy className="h-4 w-4" />;
      case "print": return <Printer className="h-4 w-4" />;
    }
  }

  if (!mounted) return null;

  return createPortal(
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="group print:hidden fixed bottom-[4.75rem] right-5 z-40 inline-flex items-center gap-2 border-2 border-[#0f172a] bg-[#0f172a] px-3.5 py-2 font-mono text-[11px] font-bold uppercase tracking-widest text-white shadow-[4px_4px_0_var(--zolf-accent)] transition hover:bg-[var(--zolf-accent)] hover:shadow-[4px_4px_0_#0f172a] dark:border-slate-500 dark:bg-[#111827] dark:text-slate-100 dark:hover:border-[var(--zolf-accent)] dark:hover:bg-[var(--zolf-accent)] dark:hover:text-white"
        aria-label="Open command palette"
      >
        <Command className="h-3.5 w-3.5 text-[var(--zolf-accent)] transition group-hover:text-white" />
        <span>K</span>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setOpen(false)}
            className="fixed inset-0 z-[200] flex items-start justify-center bg-slate-900/60 px-4 pt-[12vh] backdrop-blur-sm dark:bg-black/70"
          >
            <motion.div
              initial={{ opacity: 0, y: -12, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.98 }}
              transition={{ duration: 0.16 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-lg overflow-hidden border-2 border-[#0f172a] bg-white shadow-[10px_10px_0_var(--zolf-accent)] dark:border-slate-600 dark:bg-[#111827]"
            >
              <div className="flex items-center gap-3 border-b-2 border-[#0f172a] bg-[#0f172a] px-4 py-3 text-white dark:border-slate-700 dark:bg-slate-950">
                <Search className="h-4 w-4 text-[var(--zolf-accent)]" />
                <input
                  ref={inputRef}
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Jump to route or run command..."
                  className="w-full bg-transparent font-mono text-xs text-white placeholder-slate-400 outline-none"
                />
                <span className="border border-slate-600 px-1.5 py-0.5 font-mono text-[9px] font-bold text-slate-300">
                  ESC
                </span>
              </div>

              <div className="max-h-72 overflow-y-auto divide-y divide-slate-200 dark:divide-slate-800">
                {filtered.length === 0 ? (
                  <p className="p-6 text-center font-mono text-xs text-slate-500 dark:text-slate-400">
                    No matching commands.
                  </p>
                ) : (
                  filtered.map((item, idx) => {
                    const active = idx === selectedIdx;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onMouseEnter={() => setSelectedIdx(idx)}
                        onClick={() => {
                          item.run();
                          if (item.id !== "act-email") setOpen(false);
                        }}
                        className={`flex w-full items-center justify-between gap-3 px-4 py-3 text-left transition ${
                          active
                            ? "bg-[#0f172a] text-white dark:bg-[var(--zolf-accent)] dark:text-white"
                            : "bg-white text-[#0f172a] hover:bg-slate-50 dark:bg-[#111827] dark:text-slate-100 dark:hover:bg-slate-800"
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <span className={active ? "text-[var(--zolf-accent)] dark:text-white" : "text-slate-500 dark:text-slate-400"}>
                            {renderIcon(item.icon)}
                          </span>
                          <div>
                            <p className="text-xs font-bold">{item.label}</p>
                            <p
                              className={`font-mono text-[9px] uppercase tracking-wider ${
                                active ? "text-slate-300 dark:text-[var(--zolf-accent-text)]" : "text-slate-400 dark:text-slate-500"
                              }`}
                            >
                              {item.group}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 font-mono text-[10px] font-bold uppercase">
                          <span className={active ? "text-[var(--zolf-accent)] dark:text-white" : "text-slate-400 dark:text-slate-400"}>
                            {item.hint}
                          </span>
                          <ArrowRight className="h-3.5 w-3.5" />
                        </div>
                      </button>
                    );
                  })
                )}
              </div>

              <div className="flex items-center justify-between border-t border-slate-200 bg-slate-50 px-4 py-2 font-mono text-[10px] text-slate-500 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-400">
                <span>↑↓ NAVIGATE · ENTER EXECUTE</span>
                <span className="font-bold text-[var(--zolf-accent)]">ZOLF // CMD</span>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>,
    document.body
  );
}

