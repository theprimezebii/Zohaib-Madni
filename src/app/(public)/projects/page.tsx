export const metadata = { title: "Projects" };

import { FolderKanban, Terminal, ShieldCheck, Layers } from "lucide-react";
import { connectDB } from "@/lib/db/connect";
import { Project } from "@/lib/models/Project";
import { ProjectsIndex, type IndexedProject } from "@/components/public/ProjectsIndex";
import { PageHero, PageDispatch } from "@/components/public/PageShell";
import { MotionFade } from "@/components/public/MotionFade";

export const dynamic = "force-dynamic";

export default async function ProjectsPage() {
  await connectDB();
  const rawProjects = await Project.find().sort({ order: 1, createdAt: -1 }).lean();

  const projects: IndexedProject[] = rawProjects.map((p) => ({
    id: String(p._id),
    slug: p.slug,
    title: p.title,
    summary: p.summary,
    description: p.description || "",
    imageUrl: p.coverImage || "",
    category: p.category || "SYSTEM",
    status: p.status || "DEPLOYED",
    techStack: Array.isArray(p.techStack) ? p.techStack : (Array.isArray((p as any).stack) ? (p as any).stack : []),
    featured: Boolean(p.featured),
    liveUrl: p.liveUrl || "",
    repoUrl: p.repoUrl || "",
  }));

  const featuredCount = projects.filter((p) => p.featured).length;
  const activeCount = projects.filter((p) =>
    String(p.status).toUpperCase().includes("LIVE") ||
    String(p.status).toUpperCase().includes("DEPLOY")
  ).length;
  const categoryCount = new Set(projects.map((p) => p.category)).size;

  return (
    <div className="space-y-12">
      <PageHero
        eyebrow="ARCHIVE // PROJECTS"
        statusText="INDEX ONLINE"
        title="Deployed Systems"
        subtitle="Security Tooling // Full-Stack Platforms // AI Agents"
        description="A curated registry of offensive security prototypes, multi-agent research architectures, and production web applications built across academic and independent tracks."
        aside={
          <>
            <span className="inline-flex items-center gap-2">
              <Terminal className="h-3.5 w-3.5 text-[var(--zolf-accent)]" />
              Stack: Next.js / FastAPI / Python
            </span>
            <span className="inline-flex items-center gap-2">
              <ShieldCheck className="h-3.5 w-3.5 text-[var(--zolf-accent)]" />
              Focus: Red Team / SOC / Web
            </span>
            <span className="inline-flex items-center gap-2">
              <Layers className="h-3.5 w-3.5 text-[var(--zolf-accent)]" />
              Source: Live MongoDB Registry
            </span>
          </>
        }
        stats={[
          { label: "TOTAL BUILDS", value: String(projects.length).padStart(2, "0") },
          { label: "FEATURED", value: String(featuredCount).padStart(2, "0"), accent: true },
          { label: "LIVE / DEPLOYED", value: String(activeCount).padStart(2, "0") },
          { label: "CATEGORIES", value: String(categoryCount).padStart(2, "0") },
        ]}
      />

      <MotionFade delay={0.08}>
        <ProjectsIndex projects={projects} />
      </MotionFade>

      <PageDispatch
        primaryLabel="About Dossier"
        primaryHref="/about"
        secondaryLabel="Contact"
        secondaryHref="/contact"
        heading="Need full context on my background or want to collaborate?"
      />
    </div>
  );
}


