"use client";


import { NexusLogo } from "@/components/brand/NexusLogo";
import Link from "next/link";
import { ArrowUpRight, ArrowUp, Mail } from "lucide-react";
import { PUBLIC_NAV, SOCIAL_CHANNELS } from "@/lib/config/site";

export function Footer({
  navLinks,
  socialChannels,
  brandTitle,
}: {
  navLinks?: { code?: string; label: string; href: string }[];
  socialChannels?: { code?: string; label: string; sub: string; href: string }[];
  brandTitle?: string;
}) {
  const activeNav = navLinks && navLinks.length > 0 ? navLinks : PUBLIC_NAV;
  const activeChannels =
    socialChannels && socialChannels.length > 0 ? socialChannels : SOCIAL_CHANNELS;
  const year = new Date().getFullYear();

  function scrollToTop() {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <footer className="print:hidden relative mt-20 border-t-2 border-[#0f172a] bg-slate-50 text-[#0f172a] dark:border-slate-700 dark:bg-[#020617] dark:text-slate-100">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-40 dark:opacity-15"
        style={{
          backgroundImage:
            "linear-gradient(to right, #94a3b8 1px, transparent 1px), linear-gradient(to bottom, #94a3b8 1px, transparent 1px)",
          backgroundSize: "32px 32px",
        }}
      />

      <div className="relative mx-auto max-w-6xl px-4 pb-24 pt-12 sm:px-6 lg:px-8">
        <div className="relative border-2 border-[#0f172a] bg-white shadow-[8px_8px_0_#0f172a] dark:border-slate-700 dark:bg-[#0f172a] dark:shadow-[8px_8px_0_#ff4d00]">
          {/* Corner Brackets */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -left-[3px] -top-[3px] h-3 w-3 border-l-4 border-t-4 border-[#ff4d00]"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -right-[3px] -top-[3px] h-3 w-3 border-r-4 border-t-4 border-[#ff4d00]"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-[3px] -left-[3px] h-3 w-3 border-b-4 border-l-4 border-[#ff4d00]"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-[3px] -right-[3px] h-3 w-3 border-b-4 border-r-4 border-[#ff4d00]"
          />

          {/* Top Status Strip */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-[#0f172a] bg-[#0f172a] px-5 py-2 font-mono text-[10px] font-bold uppercase tracking-widest text-slate-300 dark:border-slate-700">
            <span>DOC // END-MANIFEST</span>
            <span className="inline-flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-emerald-400" />
              ALL SYSTEMS ONLINE · REV {year}
            </span>
          </div>

          {/* Brand + CTA Row */}
          <div className="flex flex-col justify-between gap-5 border-b-2 border-[#0f172a] p-6 sm:flex-row sm:items-center dark:border-slate-700">
            <div>
              <p className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">
                Zohaib Madni // BS Software Engineering
              </p>
              <h2 className="mt-1 text-2xl font-black tracking-tight sm:text-3xl">
                <NexusLogo size="sm" showWordmark={true} />
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <Link
                href="/contact"
                className="inline-flex items-center gap-2 border-2 border-[#0f172a] bg-[#ff4d00] px-4 py-2.5 font-mono text-[11px] font-black uppercase tracking-widest text-white shadow-[4px_4px_0_#0f172a] transition hover:-translate-y-0.5 hover:bg-[#e04300] dark:border-[#ff4d00] dark:shadow-[4px_4px_0_#ffffff]"
              >
                <Mail className="h-3.5 w-3.5" />
                <span>Initiate Dispatch</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
              <button
                type="button"
                onClick={scrollToTop}
                aria-label="Back to top"
                className="inline-flex h-[42px] w-[42px] items-center justify-center border-2 border-[#0f172a] bg-white text-[#0f172a] transition hover:border-[#ff4d00] hover:text-[#ff4d00] dark:border-slate-700 dark:bg-[#111827] dark:text-slate-200 dark:hover:border-[#ff4d00]"
              >
                <ArrowUp className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Directory + External Channels */}
          <div className="grid divide-y-2 divide-[#0f172a] md:grid-cols-12 md:divide-x-2 md:divide-y-0 dark:divide-slate-700">
            <div className="p-6 md:col-span-5">
              <p className="mb-4 font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">
                <span className="mr-1.5 text-[#ff4d00]">01 /</span>Directory
              </p>
              <ul className="divide-y divide-slate-200 dark:divide-slate-800">
                {activeNav.map((item, idx) => (
                  <li key={`${item.code || item.label}-${idx}`}>
                    <Link
                      href={item.href}
                      className="group flex items-center justify-between py-2.5 font-mono text-xs font-bold uppercase tracking-wider text-[#0f172a] transition hover:text-[#ff4d00] dark:text-slate-200 dark:hover:text-[#ff4d00]"
                    >
                      <span className="flex items-center gap-3">
                        <span className="text-[10px] text-[#ff4d00]">
                          {String(idx).padStart(2, "0")}
                        </span>
                        {item.label}
                      </span>
                      <ArrowUpRight className="h-3.5 w-3.5 opacity-40 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100" />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="p-6 md:col-span-7">
              <p className="mb-4 font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">
                <span className="mr-1.5 text-[#ff4d00]">02 /</span>External Channels
              </p>
              <div className="grid gap-3 sm:grid-cols-2">
                {activeChannels.map((ch, idx) => (
                  <a
                    key={`${ch.code || ch.label}-${idx}`}
                    href={ch.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex items-center justify-between border-2 border-[#0f172a] bg-slate-50 px-3.5 py-2.5 transition hover:-translate-y-0.5 hover:border-[#ff4d00] hover:bg-white hover:shadow-[4px_4px_0_#ff4d00] dark:border-slate-700 dark:bg-[#111827] dark:hover:border-[#ff4d00]"
                  >
                    <div className="min-w-0">
                      <span className="block font-mono text-[9px] font-bold uppercase tracking-widest text-[#ff4d00]">
                        CH-{String(idx + 1).padStart(2, "0")}
                      </span>
                      <span className="block truncate text-xs font-black text-[#0f172a] dark:text-white">
                        {ch.label}
                      </span>
                      <span className="block truncate font-mono text-[10px] text-slate-500 dark:text-slate-400">
                        {ch.sub}
                      </span>
                    </div>
                    <ArrowUpRight className="h-4 w-4 shrink-0 text-slate-400 transition group-hover:text-[#ff4d00]" />
                  </a>
                ))}
              </div>
            </div>
          </div>

          {/* Bottom Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t-2 border-[#0f172a] bg-slate-100 px-6 py-3 font-mono text-[10px] font-bold uppercase tracking-widest text-slate-500 dark:border-slate-700 dark:bg-[#0b1120] dark:text-slate-400">
            <span>© {year} Zohaib Madni</span>
            <span className="flex flex-wrap items-center gap-3">
              <span>
                <kbd className="border border-slate-400 bg-white px-1.5 py-0.5 text-[#0f172a] dark:border-slate-600 dark:bg-slate-900 dark:text-slate-200">
                  Ctrl+K
                </kbd>{" "}
                Palette
              </span>
              <span>
                <kbd className="border border-slate-400 bg-white px-1.5 py-0.5 text-[#0f172a] dark:border-slate-600 dark:bg-slate-900 dark:text-slate-200">
                  Ctrl+J
                </kbd>{" "}
                Assistant
              </span>
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
