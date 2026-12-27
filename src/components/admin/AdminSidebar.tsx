"use client";


import { NexusLogo } from "@/components/brand/NexusLogo";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { LayoutDashboard, User, Briefcase, GraduationCap, Award, Cpu, FolderKanban, FileText, Images, Mail, LogOut, ExternalLink, Terminal, BarChart3, Snowflake } from "lucide-react";
import { ThemeToggle } from "@/components/shared/ThemeToggle";

const NAV_ITEMS = [
  { label: "Overview", href: "/admin", icon: LayoutDashboard },
  { label: "Profile", href: "/admin/profile", icon: User },
  { label: "Experience", href: "/admin/experience", icon: Briefcase },
  { label: "Certifications", href: "/admin/certifications", icon: Award },
  { href: "/admin/education", label: "Education", icon: GraduationCap },
  { label: "Skills", href: "/admin/skills", icon: Cpu },
  { label: "Projects", href: "/admin/projects", icon: FolderKanban },
  { label: "Blogs", href: "/admin/blogs", icon: FileText },
  { label: "Gallery", href: "/admin/gallery", icon: Images },
  { label: "Messages", href: "/admin/messages", icon: Mail },
  { label: "Analytics", href: "/admin/analytics", icon: BarChart3 },
  { label: "Flavors", href: "/admin/flavors", icon: Snowflake },
];

export function AdminSidebar() {
  const pathname = usePathname();
  const router = useRouter();

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  }

  return (
    <aside className="flex w-full flex-col border-b-2 border-[#0f172a] bg-white dark:border-slate-700 dark:bg-[#0f172a] lg:fixed lg:inset-y-0 lg:left-0 lg:w-64 lg:border-b-0 lg:border-r-2">
      {/* Top Brand Bar */}
      <div className="flex items-center justify-between border-b-2 border-[#0f172a] bg-[#0f172a] px-5 py-4 text-white dark:border-slate-700 dark:bg-slate-950">
        <Link href="/admin" className="inline-flex items-center gap-2 font-mono text-xs font-black uppercase tracking-[0.2em]">
          <Terminal className="h-4 w-4 text-[#ff4d00]" />
          <NexusLogo size="sm" showWordmark={true} />
        </Link>
        <span className="h-2 w-2 rounded-full bg-emerald-400" title="System Online" />
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 overflow-x-auto p-3 lg:overflow-y-auto">
        <ul className="flex gap-1.5 lg:flex-col lg:gap-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive =
              item.href === "/admin"
                ? pathname === "/admin"
                : pathname.startsWith(item.href);

            return (
              <li key={item.href} className="shrink-0">
                <Link
                  href={item.href}
                  className={`flex items-center gap-3 border-2 px-3 py-2 font-mono text-[11px] font-bold uppercase tracking-wider transition ${
                    isActive
                      ? "border-[#0f172a] bg-[#0f172a] text-white dark:border-[#ff4d00] dark:bg-[#ff4d00] dark:text-white"
                      : "border-transparent text-slate-600 hover:border-[#0f172a] hover:bg-slate-50 hover:text-[#0f172a] dark:text-slate-300 dark:hover:border-slate-600 dark:hover:bg-slate-900 dark:hover:text-white"
                  }`}
                >
                  <Icon
                    className={`h-4 w-4 shrink-0 ${
                      isActive ? "text-[#ff4d00] dark:text-white" : "text-slate-400"
                    }`}
                  />
                  <span>{item.label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Bottom Controls */}
      <div className="space-y-2 border-t-2 border-[#0f172a] bg-slate-50 p-3 dark:border-slate-700 dark:bg-slate-950">
        <div className="flex items-center justify-between gap-2">
          <ThemeToggle className="w-full justify-center" />
        </div>

        <Link
          href="/"
          target="_blank"
          rel="noreferrer"
          className="flex w-full items-center justify-center gap-2 border-2 border-[#0f172a] bg-white px-3 py-2 font-mono text-[10px] font-bold uppercase tracking-widest text-[#0f172a] transition hover:border-[#ff4d00] hover:text-[#ff4d00] dark:border-slate-600 dark:bg-[#0f172a] dark:text-slate-200 dark:hover:border-[#ff4d00] dark:hover:text-[#ff4d00]"
        >
          <ExternalLink className="h-3.5 w-3.5" />
          Live Site
        </Link>

        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center justify-center gap-2 border-2 border-red-600 bg-white px-3 py-2 font-mono text-[10px] font-bold uppercase tracking-widest text-red-600 transition hover:bg-red-600 hover:text-white dark:bg-transparent dark:text-red-400 dark:hover:bg-red-600 dark:hover:text-white"
        >
          <LogOut className="h-3.5 w-3.5" />
          Sign Out
        </button>
</div>
    </aside>
  );
}

