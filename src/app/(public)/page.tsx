export const metadata = { title: { absolute: "Zohaib's Portfolio" } };

import Link from "next/link";
import {
  ArrowRight,
  Shield,
  Terminal,
  Cpu,
  ArrowUpRight,
  MapPin,
  Radio,
} from "lucide-react";
import { connectDB } from "@/lib/db/connect";
import { Profile } from "@/lib/models/Profile";
import { Project } from "@/lib/models/Project";
import { Blog } from "@/lib/models/Blog";
import { Skill } from "@/lib/models/Skill";
import { Experience } from "@/lib/models/Experience";
import { ProjectShowcase, type ShowcaseProject } from "@/components/public/ProjectShowcase";
import { MotionFade } from "@/components/public/MotionFade";
import { HeroSpotlight } from "@/components/public/HeroSpotlight";
import { ScrambleText } from "@/components/public/ScrambleText";

export const dynamic = "force-dynamic";

const UNIT_ICONS = [Shield, Cpu, Terminal];

export default async function HomePage() {
  await connectDB();
  const [
    profile,
    featuredProjects,
    latestBlogs,
    totalProjects,
    totalBlogs,
    totalSkills,
    totalExperience,
  ] = await Promise.all([
    Profile.findOne({ key: "primary" }).lean(),
    Project.find({ featured: true }).sort({ order: 1 }).limit(2).lean(),
    Blog.find({ published: true }).sort({ publishedAt: -1 }).limit(2).lean(),
    Project.countDocuments(),
    Blog.countDocuments({ published: true }),
    Skill.countDocuments(),
    Experience.countDocuments(),
  ]);

  const unitCards =
    profile?.unitCards && profile.unitCards.length > 0
      ? profile.unitCards
      : [];

  const showcaseItems: ShowcaseProject[] = featuredProjects.map((p) => ({
    id: String(p._id),
    title: p.title,
    category: p.category,
    summary: p.summary,
    description: p.description,
    status: p.status,
    techStack: p.techStack || [],
    imageUrl: p.coverImage || "",
    liveUrl: p.liveUrl,
    repoUrl: p.repoUrl,
  }));

  const brandBadge = profile?.brandTitle || "ZOLF // NEXUS";
  const displayName = profile?.fullName || "";
  const displayHeadline = profile?.headline || profile?.subheadline || "";
  const primaryLabel = profile?.ctaPrimaryLabel || "Explore Work";
  const primaryHref = profile?.ctaPrimaryHref || "/projects";
  const secondaryLabel = profile?.ctaSecondaryLabel || "Dossier / Resume";
  const secondaryHref = profile?.ctaSecondaryHref || "/about";
  const statusText = profile?.availability || "";
  const locationText = profile?.location || "";
  const handleText = profile?.handle || "";

  const telemetry = [
    { label: "PROJECTS", value: String(totalProjects).padStart(2, "0"), href: "/projects" },
    { label: "BRIEFINGS", value: String(totalBlogs).padStart(2, "0"), href: "/blog" },
    { label: "SKILLS", value: String(totalSkills).padStart(2, "0"), href: "/about" },
    { label: "ROLES", value: String(totalExperience).padStart(2, "0"), href: "/about" },
  ];

  return (
    <div className="space-y-12 pb-10">
      {/* 01 // Elevated 2-Column Hero (100% driven by /admin/profile + live MongoDB counts) */}
      <div className="eid-hero-shell relative"><HeroSpotlight>
        <div className="grid items-center gap-8 lg:grid-cols-12">
          {/* Left: Identity & CTAs */}
          <div className="space-y-6 lg:col-span-7">
            <div className="inline-flex items-center border border-[var(--zolf-accent)]/40 bg-[var(--zolf-accent)]/10 px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[var(--zolf-accent)]">
              {brandBadge}
            </div>

            {displayName && (
              <h1 className="max-w-3xl text-4xl font-black uppercase tracking-tight text-[#0f172a] sm:text-6xl dark:text-white">
                <ScrambleText text={displayName} />
              </h1>
            )}

            {displayHeadline && (
              <p className="max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg dark:text-slate-300">
                {displayHeadline}
              </p>
            )}

            <div className="flex flex-wrap items-center gap-3.5 pt-2">
              <Link
                href={primaryHref}
                className="group inline-flex items-center gap-2 border-2 border-[#0f172a] bg-[#0f172a] px-6 py-3 font-mono text-xs font-bold uppercase tracking-widest text-white shadow-[4px_4px_0_var(--zolf-accent)] transition duration-200 hover:-translate-x-0.5 hover:-translate-y-0.5 hover:border-[var(--zolf-accent)] hover:bg-[var(--zolf-accent)] hover:shadow-[6px_6px_0_#0f172a] dark:border-[var(--zolf-accent)] dark:bg-[var(--zolf-accent)] dark:shadow-[4px_4px_0_#0f172a] dark:hover:bg-[var(--zolf-accent-hover)]"
              >
                {primaryLabel}
                <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1" />
              </Link>
              <Link
                href={secondaryHref}
                className="inline-flex items-center gap-2 border-2 border-[#0f172a] bg-white px-6 py-3 font-mono text-xs font-bold uppercase tracking-widest text-[#0f172a] transition duration-200 hover:-translate-x-0.5 hover:-translate-y-0.5 hover:border-[var(--zolf-accent)] hover:text-[var(--zolf-accent)] hover:shadow-[4px_4px_0_var(--zolf-accent)] dark:border-slate-700 dark:bg-[#111827] dark:text-white dark:hover:border-[var(--zolf-accent)]"
              >
                {secondaryLabel}
              </Link>
            </div>
          </div>

          {/* Right: Live Operator Status Card */}
          <div className="lg:col-span-5">
            <div className="border-2 border-[#0f172a] bg-white/95 p-5 shadow-[6px_6px_0_#0f172a] backdrop-blur-sm dark:border-slate-700 dark:bg-[#0b1120]/95 dark:shadow-[6px_6px_0_var(--zolf-accent)]">
              <div className="flex items-center justify-between border-b border-slate-200 pb-3 dark:border-slate-800">
                <span className="inline-flex items-center gap-2 font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[var(--zolf-accent)]">
                  <Radio className="h-3.5 w-3.5" />
                  OPERATOR // LIVE
                </span>
                {handleText && (
                  <span className="font-mono text-[10px] font-bold text-slate-500 dark:text-slate-400">
                    @{handleText}
                  </span>
                )}
              </div>

              {(statusText || locationText) && (
                <div className="space-y-2 border-b border-slate-200 py-4 dark:border-slate-800">
                  {statusText && (
                    <div className="flex items-center gap-2 font-mono text-xs font-bold text-emerald-700 dark:text-emerald-400">
                      <span className="h-2 w-2 rounded-full bg-emerald-500" />
                      {statusText}
                    </div>
                  )}
                  {locationText && (
                    <div className="flex items-center gap-2 font-mono text-xs text-slate-600 dark:text-slate-300">
                      <MapPin className="h-3.5 w-3.5 text-[var(--zolf-accent)]" />
                      {locationText}
                    </div>
                  )}
                </div>
              )}

              <div className="mt-4 grid grid-cols-2 gap-2.5">
                {telemetry.map((stat) => (
                  <Link
                    key={stat.label}
                    href={stat.href}
                    className="group border border-slate-200 bg-slate-50 px-3 py-2.5 transition hover:border-[var(--zolf-accent)] dark:border-slate-800 dark:bg-[#111827] dark:hover:border-[var(--zolf-accent)]"
                  >
                    <p className="font-mono text-[9px] font-bold uppercase tracking-widest text-slate-500 dark:text-slate-400">
                      {stat.label}
                    </p>
                    <p className="mt-0.5 text-2xl font-black tracking-tight text-[#0f172a] group-hover:text-[var(--zolf-accent)] dark:text-white">
                      {stat.value}
                    </p>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      </HeroSpotlight></div>

      {/* 02 // Core Focus (hidden automatically if unitCards is empty) */}
      {unitCards.length > 0 && (
        <MotionFade delay={0.08}>
          <section className="space-y-5">
            <div className="flex items-end justify-between border-b-2 border-[#0f172a] pb-3 dark:border-slate-800">
              <h2 className="font-mono text-sm font-bold uppercase tracking-[0.2em] text-[#0f172a] dark:text-white">
                <span className="mr-2 text-[var(--zolf-accent)]">01 /</span>Core Focus
              </h2>
              <Link
                href="/about"
                className="inline-flex items-center gap-1 font-mono text-[10px] font-bold uppercase tracking-widest text-slate-500 transition hover:text-[var(--zolf-accent)] dark:text-slate-400"
              >
                Full Dossier
                <ArrowUpRight className="h-3 w-3" />
              </Link>
            </div>

            <div className="grid gap-5 md:grid-cols-3">
              {unitCards.slice(0, 3).map((unit, idx) => {
                const Icon = UNIT_ICONS[idx % UNIT_ICONS.length];
                return (
                  <div
                    key={unit.code || idx}
                    className="group relative flex flex-col justify-between space-y-4 border-2 border-[#0f172a] bg-white p-5 transition duration-200 hover:-translate-y-1 hover:border-[var(--zolf-accent)] hover:shadow-[6px_6px_0_var(--zolf-accent)] dark:border-slate-800 dark:bg-[#111827]"
                  >
                    <span className="pointer-events-none absolute right-2 top-2 h-2.5 w-2.5 border-r-2 border-t-2 border-transparent transition group-hover:border-[var(--zolf-accent)]" />
                    <div className="space-y-3">
                      <div className="flex items-center justify-between font-mono text-[10px] font-bold uppercase tracking-widest">
                        <span className="text-[var(--zolf-accent)]">{unit.code}</span>
                        <Icon className="h-4 w-4 text-slate-400 transition duration-200 group-hover:scale-110 group-hover:text-[var(--zolf-accent)]" />
                      </div>
                      <h3 className="text-base font-black text-[#0f172a] dark:text-white">
                        {unit.title}
                      </h3>
                      <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                        {unit.description}
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-1.5 pt-2">
                      {(unit.skills || []).slice(0, 3).map((skill) => (
                        <span
                          key={skill}
                          className="border border-slate-300 bg-slate-50 px-2 py-0.5 font-mono text-[10px] font-bold uppercase text-slate-700 transition group-hover:border-[var(--zolf-accent)]/40 dark:border-slate-700 dark:bg-[#0b1120] dark:text-slate-300"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </MotionFade>
      )}

      {/* 03 // Featured Projects */}
      {showcaseItems.length > 0 && (
        <MotionFade delay={0.14}>
          <section className="space-y-5">
            <div className="flex items-end justify-between border-b-2 border-[#0f172a] pb-3 dark:border-slate-800">
              <h2 className="font-mono text-sm font-bold uppercase tracking-[0.2em] text-[#0f172a] dark:text-white">
                <span className="mr-2 text-[var(--zolf-accent)]">02 /</span>Featured Projects
              </h2>
              <Link
                href="/projects"
                className="inline-flex items-center gap-1 font-mono text-[10px] font-bold uppercase tracking-widest text-slate-500 transition hover:text-[var(--zolf-accent)] dark:text-slate-400"
              >
                All Projects
                <ArrowUpRight className="h-3 w-3" />
              </Link>
            </div>
            <ProjectShowcase projects={showcaseItems} />
          </section>
        </MotionFade>
      )}

      {/* 04 // Latest Dispatches */}
      {latestBlogs.length > 0 && (
        <MotionFade delay={0.2}>
          <section className="space-y-5">
            <div className="flex items-end justify-between border-b-2 border-[#0f172a] pb-3 dark:border-slate-800">
              <h2 className="font-mono text-sm font-bold uppercase tracking-[0.2em] text-[#0f172a] dark:text-white">
                <span className="mr-2 text-[var(--zolf-accent)]">03 /</span>Latest Dispatches
              </h2>
              <Link
                href="/blog"
                className="inline-flex items-center gap-1 font-mono text-[10px] font-bold uppercase tracking-widest text-slate-500 transition hover:text-[var(--zolf-accent)] dark:text-slate-400"
              >
                All Posts
                <ArrowUpRight className="h-3 w-3" />
              </Link>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              {latestBlogs.map((b) => (
                <Link
                  key={String(b._id)}
                  href={`/blog/${b.slug}`}
                  className="group space-y-2 border-2 border-[#0f172a] bg-white p-5 transition duration-200 hover:-translate-y-1 hover:border-[var(--zolf-accent)] hover:shadow-[6px_6px_0_var(--zolf-accent)] dark:border-slate-800 dark:bg-[#111827]"
                >
                  <div className="flex items-center justify-between font-mono text-[10px] font-bold uppercase tracking-widest text-[var(--zolf-accent)]">
                    <span>{b.category}</span>
                    <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </div>
                  <h3 className="text-base font-black text-[#0f172a] transition group-hover:text-[var(--zolf-accent)] dark:text-white">
                    {b.title}
                  </h3>
                  <p className="line-clamp-2 text-sm text-slate-600 dark:text-slate-300">
                    {b.excerpt}
                  </p>
                </Link>
              ))}
            </div>
          </section>
        </MotionFade>
      )}
    </div>
  );
}


