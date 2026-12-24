import Link from "next/link";
import { ArrowLeft, ArrowUpRight, Compass, FolderKanban, Mail, Terminal } from "lucide-react";
import { NexusLogo } from "@/components/brand/NexusLogo";

const DESTINATIONS = [
  { label: "Home", href: "/", meta: "01 / Overview", icon: Compass },
  { label: "Projects", href: "/projects", meta: "02 / Builds", icon: FolderKanban },
  { label: "Briefings", href: "/blog", meta: "03 / Writeups", icon: Terminal },
  { label: "Contact", href: "/contact", meta: "04 / Comms", icon: Mail },
];

export default function NotFound() {
  return (
    <main className="relative flex min-h-[84vh] items-center overflow-hidden bg-slate-50 px-6 py-16 text-slate-900 transition-colors dark:bg-[#050811] dark:text-slate-100 sm:px-10 lg:px-20">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,rgba(15,23,42,0.045)_1px,transparent_1px),linear-gradient(to_bottom,rgba(15,23,42,0.045)_1px,transparent_1px)] bg-[size:40px_40px] dark:bg-[linear-gradient(to_right,rgba(148,163,184,0.06)_1px,transparent_1px),linear-gradient(to_bottom,rgba(148,163,184,0.06)_1px,transparent_52px)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 right-0 h-80 w-80 rounded-full bg-[#ff5a1f]/12 blur-3xl dark:bg-[#ff5a1f]/15"
      />

      <div className="relative z-10 mx-auto grid w-full max-w-5xl grid-cols-1 gap-12 lg:grid-cols-12 lg:items-end">
        <div className="space-y-6 lg:col-span-7">
          <div className="flex items-center justify-between border-b border-slate-200 pb-4 dark:border-slate-800">
            <NexusLogo size="sm" showWordmark={true} />
            <span className="font-mono text-xs font-semibold tracking-[0.22em] text-[#ea580c] dark:text-[#ff6a2b]">
              404 // NOT FOUND
            </span>
          </div>

          <div className="space-y-3">
            <p className="font-mono text-xs uppercase tracking-[0.24em] text-slate-500 dark:text-slate-400">
              Zohaib&apos;s Portfolio
            </p>
            <h1 className="text-4xl font-bold tracking-tight text-slate-950 dark:text-white sm:text-5xl">
              This page could not be found.
            </h1>
            <p className="max-w-xl text-sm leading-7 text-slate-600 dark:text-slate-300 sm:text-base">
              The route you requested is missing or has moved. Return to the main portfolio index
              or open one of the active sections.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Link
              href="/"
              className="inline-flex items-center gap-2 rounded-md bg-[#ff5a1f] px-4 py-2.5 font-mono text-xs font-semibold uppercase tracking-[0.14em] text-white transition hover:bg-[#ea580c]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Portfolio
            </Link>
            <Link
              href="/projects"
              className="inline-flex items-center gap-2 rounded-md border border-slate-300 bg-white/80 px-4 py-2.5 font-mono text-xs font-semibold uppercase tracking-[0.14em] text-slate-800 transition hover:border-[#ff5a1f] hover:text-[#ea580c] dark:border-slate-700 dark:bg-slate-900/70 dark:text-slate-200 dark:hover:border-[#ff6a2b] dark:hover:text-[#ff6a2b]"
            >
              Explore Projects
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>

        <aside className="rounded-xl border border-slate-200/90 bg-white/85 p-5 backdrop-blur-sm dark:border-slate-800 dark:bg-slate-900/65 lg:col-span-5">
          <div className="mb-3 flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.18em] text-slate-500 dark:text-slate-400">
            <span>Available Routes</span>
            <span>HTTP 404</span>
          </div>
          <div className="divide-y divide-slate-200/80 dark:divide-slate-800">
            {DESTINATIONS.map(({ label, href, meta, icon: Icon }) => (
              <Link
                key={href}
                href={href}
                className="group flex items-center justify-between py-3 transition hover:text-[#ea580c] dark:hover:text-[#ff6a2b]"
              >
                <span className="flex items-center gap-3">
                  <Icon className="h-4 w-4 text-slate-400 transition group-hover:text-[#ff5a1f]" />
                  <span className="text-sm font-medium">{label}</span>
                </span>
                <span className="flex items-center gap-2 font-mono text-xs text-slate-400">
                  {meta}
                  <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </span>
              </Link>
            ))}
          </div>
        </aside>
      </div>
    </main>
  );
}