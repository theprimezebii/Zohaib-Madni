import fs from "node:fs";
import path from "node:path";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";

// Load .env.local manually so tsx always sees MONGODB_URI without dotenv
const envPath = path.resolve(process.cwd(), ".env.local");
if (fs.existsSync(envPath)) {
  const lines = fs.readFileSync(envPath, "utf8").split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    const val = trimmed.slice(eq + 1).trim();
    if (!process.env[key]) process.env[key] = val;
  }
}

import { User } from "../src/lib/models/User";
import { Profile } from "../src/lib/models/Profile";
import { Project } from "../src/lib/models/Project";
import { Blog } from "../src/lib/models/Blog";
import { Experience } from "../src/lib/models/Experience";
import { Certification } from "../src/lib/models/Certification";
import { Skill } from "../src/lib/models/Skill";

async function seed() {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("MONGODB_URI missing from .env.local");

  await mongoose.connect(uri);
  console.log("Connected to MongoDB:", uri);

  const adminEmail = process.env.ADMIN_EMAIL || "theprimezebii@gmail.com";
  const adminPassword = process.env.ADMIN_PASSWORD || "ChangeMeNow!2026";
  const passwordHash = await bcrypt.hash(adminPassword, 12);

  await User.findOneAndUpdate(
    { email: adminEmail },
    { email: adminEmail, passwordHash, name: "Zohaib Madni", role: "admin" },
    { upsert: true, new: true }
  );

  await Profile.findOneAndUpdate(
    { key: "primary" },
    {
      key: "primary",
      fullName: "Zohaib Madni",
      brandTitle: "ZOLF // NEXUS",
      handle: "theprimezebii",
      headline: "Offensive Security & Full-Stack Engineering",
      subheadline:
        "Building autonomous AI red-team agents, local telemetry consoles, and SEO-first web architectures.",
      bio: "Fourth-year BS Software Engineering student at UIIT, PMAS-Arid Agriculture University, Rawalpindi (CGPA 3.51). Focused on cybersecurity operations, penetration testing workflows, and full-stack software engineering.",
      location: "Rawalpindi, Pakistan",
      email: adminEmail,
      availability: "Open to Cybersecurity & Software Engineering Roles",
      githubUrl: "https://github.com/theprimezebii",
      linkedinUrl: "https://linkedin.com",
      twitterUrl: "",
      resumeUrl: "",
      seoTitle: "Zohaib Madni (ZOLF) — Cybersecurity & Full-Stack Portfolio",
      seoDescription:
        "Portfolio, projects, and security research blog of Zohaib Madni — BSSE student specializing in offensive security, SOC operations, and modern full-stack development.",
      seoKeywords: [
        "Zohaib Madni",
        "theprimezebii",
        "Cybersecurity Portfolio",
        "Full-Stack Developer Pakistan",
        "GuardLoop",
        "CyberSaathi",
      ],
    },
    { upsert: true, new: true }
  );

  const projects = [
    {
      title: "GuardLoop",
      slug: "guardloop",
      category: "AI Red Teaming",
      summary:
        "Final Year Project: MAPTA-driven autonomous vulnerability assessment agent with ChromaDB and MITRE ATT&CK RAG playbooks.",
      description:
        "Full 9-page React & Vite governance dashboard coordinating multi-agent planning, technical reconnaissance, and retrieval-augmented remediation playbooks.",
      techStack: ["Python", "ChromaDB", "React", "Vite", "MITRE ATT&CK"],
      liveUrl: "https://teamzerovanta.github.io/GuardLoop/",
      repoUrl: "",
      coverImage: "",
      featured: true,
      status: "Active",
      order: 1,
    },
    {
      title: "CyberSaathi",
      slug: "cybersaathi",
      category: "Cybersecurity Tool",
      summary:
        "100% local, offline, rule-based heuristic phishing and link checker prototype designed for rapid security awareness.",
      description:
        "Evaluates suspicious URLs directly in the browser without sending user data to external APIs, paired with a clear risk breakdown.",
      techStack: ["JavaScript", "HTML", "CSS", "Heuristics"],
      liveUrl: "https://theprimezebii.github.io/CyberSaathi/",
      repoUrl: "",
      coverImage: "",
      featured: true,
      status: "Live",
      order: 2,
    },
    {
      title: "ezo-platform",
      slug: "ezo-platform",
      category: "AI & Systems",
      summary:
        "Personal voice-and-text AI assistant and host control console with 3D neural core, live telemetry, and Tailscale HTTPS access.",
      description:
        "Integrates local Ollama LLM fallbacks with system telemetry widgets for seamless desktop and mobile remote operation.",
      techStack: ["Python", "Ollama", "Tailscale", "React", "Three.js"],
      liveUrl: "",
      repoUrl: "",
      coverImage: "",
      featured: true,
      status: "Active",
      order: 3,
    },
    {
      title: "Digest",
      slug: "digest",
      category: "Full-Stack Web",
      summary:
        "Universal summarizer and notes workspace featuring YouTube transcript extraction, MongoDB cloud sync, and Vercel deployment.",
      description:
        "Streamlines technical research by converting long-form video transcripts and notes into structured, searchable summaries.",
      techStack: ["Next.js", "MongoDB", "Node.js", "Vercel"],
      liveUrl: "",
      repoUrl: "",
      coverImage: "",
      featured: false,
      status: "Live",
      order: 4,
    },
  ];

  for (const p of projects) {
    await Project.findOneAndUpdate({ slug: p.slug }, p, { upsert: true, new: true });
  }

  const experiences = [
    {
      role: "IT Support & Networking Intern",
      organization: "MGC Developments",
      location: "Rawalpindi, Pakistan",
      startDate: "Oct 2026",
      endDate: "Nov 2026",
      current: false,
      summary:
        "Managed enterprise endpoint troubleshooting, LAN cabling, asset documentation, and physical security infrastructure.",
      highlights: [
        "Hardware, software, laptop, and printer troubleshooting",
        "IT asset inventory and technical documentation",
        "LAN cabling support and internet connectivity diagnostics",
        "ZKTeco attendance and CCTV system maintenance",
      ],
      order: 1,
    },
    {
      role: "Cybersecurity Intern",
      organization: "DevelopersHub",
      location: "Remote",
      startDate: "Apr 2025",
      endDate: "Jul 2025",
      current: false,
      summary:
        "Executed foundational offensive security workflows across reconnaissance, scanning, and vulnerability assessment.",
      highlights: [
        "Nmap port scanning and service enumeration",
        "Reconnaissance methodology and target profiling",
        "Vulnerability assessment fundamentals and reporting",
      ],
      order: 2,
    },
  ];

  await Experience.deleteMany({});
  await Experience.insertMany(experiences);

  const certifications = [
    { title: "Endpoint Protection Training", issuer: "PKCERT", issueDate: "2026", credentialUrl: "", category: "Cybersecurity", order: 1 },
    { title: "Network Technician Career Path", issuer: "Cisco Networking Academy", issueDate: "2026", credentialUrl: "", category: "Networking", order: 2 },
    { title: "Google Cybersecurity Professional Certificate", issuer: "Google", issueDate: "2026", credentialUrl: "", category: "Cybersecurity", order: 3 },
    { title: "PSEB Cybersecurity Bootcamp", issuer: "PSEB", issueDate: "Oct 2026", credentialUrl: "", category: "Cybersecurity", order: 4 },
  ];

  await Certification.deleteMany({});
  await Certification.insertMany(certifications);

  const skills = [
    { name: "Nmap / Wireshark / tshark", category: "Security", level: 90, order: 1 },
    { name: "Burp Suite / Metasploit", category: "Security", level: 85, order: 2 },
    { name: "Nessus / OpenVAS", category: "Security", level: 82, order: 3 },
    { name: "Linux / Kali / LVM", category: "Systems", level: 88, order: 4 },
    { name: "Python", category: "Development", level: 90, order: 5 },
    { name: "TypeScript / Next.js / React", category: "Development", level: 87, order: 6 },
    { name: "MongoDB / SQL / ChromaDB", category: "Data", level: 84, order: 7 },
    { name: "Java / XML", category: "Development", level: 80, order: 8 },
  ];

  await Skill.deleteMany({});
  await Skill.insertMany(skills);

  await Blog.findOneAndUpdate(
    { slug: "building-guardloop-mapta-rag-playbooks" },
    {
      title: "Building GuardLoop: Combining MAPTA Agents with MITRE ATT&CK RAG Playbooks",
      slug: "building-guardloop-mapta-rag-playbooks",
      excerpt:
        "How I architected a multi-agent vulnerability assessment pipeline backed by ChromaDB and a 9-page governance dashboard.",
      content: `## Why Single-Prompt Scanners Fall Short\n\nTraditional automated scanners dump raw CVEs without context. GuardLoop uses a **Multi-Agent Planning, Technical, and Retrieval Architecture (MAPTA)** to turn reconnaissance signals into actionable, ATT&CK-mapped workflows.\n\n## Retrieval Layer with ChromaDB\n\nBy indexing structured MITRE ATT&CK playbooks inside ChromaDB, each technical agent retrieves exact verification steps instead of hallucinating flags or payloads.\n\n## Next Steps\n\nFuture milestones include automated remediation diffing and tighter CI/CD governance hooks.`,
      coverImage: "",
      category: "AI Security",
      tags: ["GuardLoop", "MITRE ATT&CK", "ChromaDB", "Red Teaming"],
      readTime: "4 min read",
      published: true,
      publishedAt: new Date("2026-12-15"),
      seoTitle: "Building GuardLoop — MAPTA Agents & MITRE ATT&CK RAG",
      seoDescription:
        "Architecture deep dive on GuardLoop: autonomous red-team vulnerability assessment using MAPTA, ChromaDB, and MITRE ATT&CK playbooks.",
    },
    { upsert: true, new: true }
  );

  console.log("Seed completed successfully.");
  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});