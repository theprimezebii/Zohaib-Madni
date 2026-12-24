import Link from "next/link";
import {
  Plus,
  ArrowUpRight,
  Terminal,
  Mail,
  FolderKanban,
  FileText,
  Images,
  Database,
  CheckCircle2,
  AlertCircle,
  Briefcase,
  Award,
  GraduationCap,
  Cpu,
  User,
} from "lucide-react";
import { connectDB } from "@/lib/db/connect";
import { Project } from "@/lib/models/Project";
import { Blog } from "@/lib/models/Blog";
import { GalleryItem } from "@/lib/models/GalleryItem";
import { Message } from "@/lib/models/Message";
import { Experience } from "@/lib/models/Experience";
import { Certification } from "@/lib/models/Certification";
import { Education } from "@/lib/models/Education";
import { Skill } from "@/lib/models/Skill";
import { Profile } from "@/lib/models/Profile";

export const dynamic = "force-dynamic";

export default async function AdminOverviewPage() {
  await connectDB();

  const [
    profile,
    projectsCount,
    blogsCount,
    galleryCount,
    unreadCount,
    totalMessages,
    experienceCount,
    certCount,
    educationCount,
    skillsCount,
    recentMessages,
    recentProjects,
    recentBlogs,
  ] = await Promise.all([
    Profile.findOne({ key: "primary" }).lean(),
    Project.countDocuments(),
    Blog.countDocuments(),
    GalleryItem.countDocuments(),
    Message.countDocuments({ read: { $ne: true } }),
    Message.countDocuments(),
    Experience.countDocuments(),
    Certification.countDocuments(),
    Education.countDocuments(),
    Skill.countDocuments(),
    Message.find().sort({ createdAt: -1 }).limit(5).lean(),
    Project.find().sort({ updatedAt: -1, createdAt: -1 }).limit(3).lean(),
    Blog.find().sort({ updatedAt: -1, createdAt: -1 }).limit(3).lean(),
  ]);

  const totalRecords =
    projectsCount +
    blogsCount +
    galleryCount +
    totalMessages +
    experienceCount +
    certCount +
    educationCount +
    skillsCount;

  const kpis = [
    {
      label: "PROJECTS",
      value: String(projectsCount).padStart(2, "0"),
      href: "/admin/projects",
      icon: FolderKanban,
    },
    {
      label: "BRIEFINGS",
      value: String(blogsCount).padStart(2, "0"),
      href: "/admin/blogs",
      icon: FileText,
    },
    {
      label: "GALLERY",
      value: String(galleryCount).padStart(2, "0"),
      href: "/admin/gallery",
      icon: Images,
    },
    {
      label: "UNREAD INBOX",
      value: String(unreadCount).padStart(2, "0"),
      href: "/admin/messages",
      icon: Mail,
      accent: unreadCount > 0,
    },
  ];

  const aboutModules = [
    {
      label: "EXPERIENCE",
      value: String(experienceCount).padStart(2, "0"),
      href: "/admin/experience",
      icon: Briefcase,
    },
    {
      label: "CERTIFICATIONS",
      value: String(certCount).padStart(2, "0"),
      href: "/admin/certifications",
      icon: Award,
    },
    {
      label: "EDUCATION",
      value: String(educationCount).padStart(2, "0"),
      href: "/admin/education",
      icon: GraduationCap,
    },
    {
      label: "SKILLS",
      value: String(skillsCount).padStart(2, "0"),
      href: "/admin/skills",
      icon: Cpu,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header + Right-Side Status & Quick Actions */}
      <div className="relative border-2 border-[#0f172a] bg-white p-6 shadow-[6px_6px_0_#0f172a] dark:border-slate-600 dark:bg-[#0f172a] dark:shadow-[6px_6px_0_#ff4d00]">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div>
            <p className="inline-flex items-center gap-2 font-mono text-[10px] font-bold uppercase tracking-[0.24em] text-[#ff4d00]">
              <Terminal className="h-3.5 w-3.5" />
              COMMAND CENTER // OVERVIEW
            </p>
            <h1 className="mt-1 text-2xl font-black uppercase tracking-tight text-[#0f172a] sm:text-3xl dark:text-white">
              System Overview
            </h1>
            <p className="mt-1 font-mono text-[11px] text-slate-500 dark:text-slate-400">
              {profile?.fullName || "Profile not set"} · {totalRecords} live MongoDB records
            </p>
          </div>

          <div className="flex flex-col items-start gap-2.5 lg:items-end">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 border border-emerald-500/40 bg-emerald-50 px-2.5 py-1 font-mono text-[10px] font-black uppercase text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                MongoDB Live
              </span>
              <Link
                href="/admin/profile"
                className="inline-flex items-center gap-1.5 border border-slate-300 bg-slate-50 px-2.5 py-1 font-mono text-[10px] font-bold uppercase text-[#0f172a] transition hover:border-[#ff4d00] hover:text-[#ff4d00] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-[#ff4d00] dark:hover:text-[#ff4d00]"
              >
                <User className="h-3 w-3" />
                Edit Profile
              </Link>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Link
                href="/admin/projects"
                className="inline-flex items-center gap-1.5 border-2 border-[#0f172a] bg-white px-3 py-2 font-mono text-[10px] font-black uppercase tracking-widest text-[#0f172a] transition hover:border-[#ff4d00] hover:text-[#ff4d00] dark:border-slate-600 dark:bg-slate-900 dark:text-white dark:hover:border-[#ff4d00] dark:hover:text-[#ff4d00]"
              >
                <Plus className="h-3.5 w-3.5" />
                Project
              </Link>
              <Link
                href="/admin/blogs"
                className="inline-flex items-center gap-1.5 border-2 border-[#0f172a] bg-white px-3 py-2 font-mono text-[10px] font-black uppercase tracking-widest text-[#0f172a] transition hover:border-[#ff4d00] hover:text-[#ff4d00] dark:border-slate-600 dark:bg-slate-900 dark:text-white dark:hover:border-[#ff4d00] dark:hover:text-[#ff4d00]"
              >
                <Plus className="h-3.5 w-3.5" />
                Briefing
              </Link>
              <Link
                href="/admin/education"
                className="inline-flex items-center gap-1.5 border-2 border-[#0f172a] bg-white px-3 py-2 font-mono text-[10px] font-black uppercase tracking-widest text-[#0f172a] transition hover:border-[#ff4d00] hover:text-[#ff4d00] dark:border-slate-600 dark:bg-slate-900 dark:text-white dark:hover:border-[#ff4d00] dark:hover:text-[#ff4d00]"
              >
                <Plus className="h-3.5 w-3.5" />
                Education
              </Link>
              <Link
                href="/admin/gallery"
                className="inline-flex items-center gap-1.5 border-2 border-[#0f172a] bg-[#ff4d00] px-3 py-2 font-mono text-[10px] font-black uppercase tracking-widest text-white transition hover:bg-[#0f172a] dark:border-slate-600 dark:hover:bg-white dark:hover:text-[#0f172a]"
              >
                <Plus className="h-3.5 w-3.5" />
                Gallery
              </Link>
            </div>
          </div>
        </div>

        {/* 4-Cell Primary KPI Telemetry Strip */}
        <div className="mt-6 grid grid-cols-2 divide-x-2 divide-y-2 divide-[#0f172a] border-2 border-[#0f172a] sm:grid-cols-4 sm:divide-y-0 dark:divide-slate-700 dark:border-slate-700">
          {kpis.map((kpi) => {
            const Icon = kpi.icon;
            return (
              <Link
                key={kpi.label}
                href={kpi.href}
                className="group flex flex-col justify-between bg-slate-50 p-4 transition hover:bg-white dark:bg-slate-900 dark:hover:bg-slate-950"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-slate-500 dark:text-slate-400">
                    {kpi.label}
                  </span>
                  <Icon className="h-3.5 w-3.5 text-slate-400 transition group-hover:text-[#ff4d00]" />
                </div>
                <p
                  className={`mt-2 text-3xl font-black tracking-tight ${
                    kpi.accent
                      ? "text-[#ff4d00]"
                      : "text-[#0f172a] group-hover:text-[#ff4d00] dark:text-white"
                  }`}
                >
                  {kpi.value}
                </p>
              </Link>
            );
          })}
        </div>

        {/* 4-Cell About / Dossier CMS Strip */}
        <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {aboutModules.map((mod) => {
            const Icon = mod.icon;
            return (
              <Link
                key={mod.label}
                href={mod.href}
                className="group flex items-center justify-between border border-slate-300 bg-slate-50 px-3.5 py-2.5 transition hover:border-[#ff4d00] hover:bg-white dark:border-slate-700 dark:bg-slate-900 dark:hover:border-[#ff4d00]"
              >
                <div className="flex items-center gap-2">
                  <Icon className="h-3.5 w-3.5 text-slate-400 transition group-hover:text-[#ff4d00]" />
                  <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-slate-600 group-hover:text-[#0f172a] dark:text-slate-300 dark:group-hover:text-white">
                    {mod.label}
                  </span>
                </div>
                <span className="font-mono text-xs font-black text-[#0f172a] group-hover:text-[#ff4d00] dark:text-white">
                  {mod.value}
                </span>
              </Link>
            );
          })}
        </div>
      </div>

      {/* Main Split: Inbox Queue (left) + Recent Content (right) */}
      <div className="grid gap-6 lg:grid-cols-12">
        <section className="flex flex-col border-2 border-[#0f172a] bg-white dark:border-slate-700 dark:bg-[#0f172a] lg:col-span-7">
          <div className="flex items-center justify-between border-b-2 border-[#0f172a] px-5 py-3.5 dark:border-slate-700">
            <h2 className="inline-flex items-center gap-2 font-mono text-xs font-black uppercase tracking-[0.2em] text-[#0f172a] dark:text-white">
              <Mail className="h-4 w-4 text-[#ff4d00]" />
              Inbox Queue
            </h2>
            <Link
              href="/admin/messages"
              className="inline-flex items-center gap-1 font-mono text-[10px] font-bold uppercase tracking-widest text-[#ff4d00] hover:underline"
            >
              View All ({totalMessages})
              <ArrowUpRight className="h-3 w-3" />
            </Link>
          </div>

          {recentMessages.length === 0 ? (
            <div className="flex flex-1 flex-col items-center justify-center p-10 text-center">
              <CheckCircle2 className="h-7 w-7 text-emerald-500" />
              <p className="mt-2 font-mono text-xs font-bold uppercase text-[#0f172a] dark:text-white">
                Inbox Clear
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                No contact dispatches waiting for review.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-slate-200 dark:divide-slate-800">
              {recentMessages.map((msg) => (
                <Link
                  key={String(msg._id)}
                  href="/admin/messages"
                  className="flex items-center justify-between gap-3 px-5 py-3.5 transition hover:bg-slate-50 dark:hover:bg-slate-900"
                >
                  <div className="min-w-0">
                    <p className="truncate font-mono text-xs font-bold uppercase text-[#0f172a] dark:text-white">
                      {!msg.read && (
                        <span className="mr-2 inline-block h-2 w-2 rounded-full bg-[#ff4d00]" />
                      )}
                      {msg.subject || "No Subject"}
                    </p>
                    <p className="mt-0.5 truncate font-mono text-[10px] text-slate-500 dark:text-slate-400">
                      {msg.name} · {msg.email}
                    </p>
                  </div>
                  <span
                    className={`shrink-0 border px-2 py-0.5 font-mono text-[9px] font-bold uppercase tracking-wider ${
                      msg.read
                        ? "border-slate-300 text-slate-500 dark:border-slate-600 dark:text-slate-400"
                        : "border-[#ff4d00] bg-orange-50 text-[#ff4d00] dark:bg-orange-950/40"
                    }`}
                  >
                    {msg.read ? "READ" : "NEW"}
                  </span>
                </Link>
              ))}
            </div>
          )}
        </section>

        <section className="flex flex-col border-2 border-[#0f172a] bg-white dark:border-slate-700 dark:bg-[#0f172a] lg:col-span-5">
          <div className="flex items-center justify-between border-b-2 border-[#0f172a] px-5 py-3.5 dark:border-slate-700">
            <h2 className="font-mono text-xs font-black uppercase tracking-[0.2em] text-[#0f172a] dark:text-white">
              Recent Updates
            </h2>
            <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-slate-400">
              LIVE FEED
            </span>
          </div>

          <div className="divide-y divide-slate-200 dark:divide-slate-800">
            {recentProjects.map((proj) => (
              <Link
                key={`proj-${String(proj._id)}`}
                href="/admin/projects"
                className="flex items-center justify-between gap-3 px-5 py-3 transition hover:bg-slate-50 dark:hover:bg-slate-900"
              >
                <div className="min-w-0">
                  <p className="font-mono text-[9px] font-bold uppercase tracking-widest text-[#ff4d00]">
                    PROJECT
                  </p>
                  <p className="truncate font-mono text-xs font-bold text-[#0f172a] dark:text-white">
                    {proj.title}
                  </p>
                </div>
                <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-slate-400" />
              </Link>
            ))}

            {recentBlogs.map((blog) => (
              <Link
                key={`blog-${String(blog._id)}`}
                href="/admin/blogs"
                className="flex items-center justify-between gap-3 px-5 py-3 transition hover:bg-slate-50 dark:hover:bg-slate-900"
              >
                <div className="min-w-0">
                  <p className="font-mono text-[9px] font-bold uppercase tracking-widest text-slate-400">
                    BRIEFING
                  </p>
                  <p className="truncate font-mono text-xs font-bold text-[#0f172a] dark:text-white">
                    {blog.title}
                  </p>
                </div>
                <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-slate-400" />
              </Link>
            ))}

            {recentProjects.length === 0 && recentBlogs.length === 0 && (
              <div className="p-6 text-center font-mono text-xs text-slate-500 dark:text-slate-400">
                No recent projects or briefings yet.
              </div>
            )}
          </div>
        </section>
      </div>

      {/* System Status & Database Summary Strip */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="flex items-center justify-between border-2 border-[#0f172a] bg-white px-4 py-3 dark:border-slate-700 dark:bg-[#0f172a]">
          <span className="inline-flex items-center gap-2 font-mono text-[10px] font-bold uppercase tracking-widest text-slate-500 dark:text-slate-400">
            <Database className="h-3.5 w-3.5 text-[#ff4d00]" />
            MongoDB Status
          </span>
          <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-black uppercase text-emerald-600 dark:text-emerald-400">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
            CONNECTED
          </span>
        </div>

        <div className="flex items-center justify-between border-2 border-[#0f172a] bg-white px-4 py-3 dark:border-slate-700 dark:bg-[#0f172a]">
          <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-slate-500 dark:text-slate-400">
            Total Records
          </span>
          <span className="font-mono text-xs font-black text-[#0f172a] dark:text-white">
            {totalRecords}
          </span>
        </div>

        <div className="flex items-center justify-between border-2 border-[#0f172a] bg-white px-4 py-3 dark:border-slate-700 dark:bg-[#0f172a]">
          <span className="inline-flex items-center gap-2 font-mono text-[10px] font-bold uppercase tracking-widest text-slate-500 dark:text-slate-400">
            {unreadCount > 0 ? (
              <AlertCircle className="h-3.5 w-3.5 text-[#ff4d00]" />
            ) : (
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
            )}
            Action Needed
          </span>
          <span className="font-mono text-xs font-black text-[#0f172a] dark:text-white">
            {unreadCount > 0 ? `${unreadCount} UNREAD` : "NONE"}
          </span>
        </div>
      </div>
    </div>
  );
}