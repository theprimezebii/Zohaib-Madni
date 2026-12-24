import fs from "fs";
import path from "path";
import mongoose from "mongoose";

if (!process.env.MONGODB_URI) {
  const envFile = path.join(process.cwd(), ".env.local");
  if (fs.existsSync(envFile)) {
    const raw = fs.readFileSync(envFile, "utf8").replace(/^\uFEFF/, "");
    for (const line of raw.split(/\r?\n/)) {
      const m = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/);
      if (m && !process.env[m[1]]) {
        process.env[m[1]] = m[2].replace(/^['"]|['"]$/g, "");
      }
    }
  }
}

import { Blog } from "./src/lib/models/Blog";
import { Category } from "./src/lib/models/Category";

const DEMO_TAXONOMY = [
  // Categories
  { scope: "blogs", kind: "category", name: "WRITEUPS" },
  { scope: "blogs", kind: "category", name: "LABS" },
  { scope: "blogs", kind: "category", name: "ENGINEERING" },
  // Nested folders (use "/" for unlimited depth)
  { scope: "blogs", kind: "subevent", name: "inside" },
  { scope: "blogs", kind: "subevent", name: "inside / outside" },
  { scope: "blogs", kind: "subevent", name: "Writeups / TryHackMe" },
  { scope: "blogs", kind: "subevent", name: "Writeups / TryHackMe / Advent of Cyber 2026" },
  { scope: "blogs", kind: "subevent", name: "Writeups / Hack The Box" },
  { scope: "blogs", kind: "subevent", name: "Labs / Wireshark" },
];

const DEMO_BLOGS = [
  {
    title: "Inside Overview Note",
    slug: "inside-overview-note",
    excerpt: "Direct briefing inside /blog/inside before drilling into /blog/inside/outside.",
    content: "This post belongs directly to folderPath 'inside'. It renders at /blog/inside/inside-overview-note.",
    category: "LABS",
    folderPath: "inside",
    tags: ["DEMO_SEED", "inside"],
    readTime: "2 min read",
    published: true,
    publishedAt: new Date("2026-12-01"),
  },
  {
    title: "Outside Target Recon",
    slug: "outside-target-recon",
    excerpt: "First briefing living at /blog/inside/outside/outside-target-recon.",
    content: "This post belongs to 'inside / outside'. Check the breadcrumbs at the top to jump back to /blog/inside.",
    category: "LABS",
    folderPath: "inside / outside",
    tags: ["DEMO_SEED", "inside", "outside"],
    readTime: "4 min read",
    published: true,
    publishedAt: new Date("2026-12-02"),
  },
  {
    title: "Outside Port Enumeration",
    slug: "outside-port-enumeration",
    excerpt: "Second briefing inside /blog/inside/outside covering Nmap service discovery.",
    content: "Running nmap -sC -sV against isolated VMware lab targets on VMnet1 (192.168.56.0/24).",
    category: "LABS",
    folderPath: "inside / outside",
    tags: ["DEMO_SEED", "Nmap", "outside"],
    readTime: "5 min read",
    published: true,
    publishedAt: new Date("2026-12-03"),
  },
  {
    title: "TryHackMe Room Index",
    slug: "tryhackme-room-index",
    excerpt: "Direct post inside /blog/writeups/tryhackme.",
    content: "Quick notes on completed TryHackMe paths before entering Advent of Cyber 2026.",
    category: "WRITEUPS",
    folderPath: "Writeups / TryHackMe",
    tags: ["DEMO_SEED", "TryHackMe"],
    readTime: "3 min read",
    published: true,
    publishedAt: new Date("2026-12-04"),
  },
  {
    title: "AoC 2026 Day 01 — Prompt Injection",
    slug: "aoc-2026-day-01-prompt-injection",
    excerpt: "Analyzing indirect prompt injection vectors in Day 01.",
    content: "Full walkthrough for /blog/writeups/tryhackme/advent-of-cyber-2026/aoc-2026-day-01-prompt-injection.",
    category: "WRITEUPS",
    folderPath: "Writeups / TryHackMe / Advent of Cyber 2026",
    tags: ["DEMO_SEED", "TryHackMe", "AoC 2026"],
    readTime: "6 min read",
    published: true,
    publishedAt: new Date("2026-12-05"),
  },
  {
    title: "AoC 2026 Day 02 — Phishing Triage",
    slug: "aoc-2026-day-02-phishing-triage",
    excerpt: "Inspecting email headers, SPF/DKIM alignment, and suspicious URLs.",
    content: "Extracted headers and decoded payloads in an isolated sandbox.",
    category: "WRITEUPS",
    folderPath: "Writeups / TryHackMe / Advent of Cyber 2026",
    tags: ["DEMO_SEED", "Phishing", "AoC 2026"],
    readTime: "5 min read",
    published: true,
    publishedAt: new Date("2026-12-06"),
  },
  {
    title: "AoC 2026 Day 03 — Log Analysis",
    slug: "aoc-2026-day-03-log-analysis",
    excerpt: "Spotting brute-force bursts and anomalous user-agents in auth logs.",
    content: "Filtered access logs with grep, awk, and frequency counting.",
    category: "WRITEUPS",
    folderPath: "Writeups / TryHackMe / Advent of Cyber 2026",
    tags: ["DEMO_SEED", "SOC", "Logs"],
    readTime: "4 min read",
    published: true,
    publishedAt: new Date("2026-12-07"),
  },
  {
    title: "HTB CTF Try Out — Web Recon",
    slug: "htb-ctf-try-out-web-recon",
    excerpt: "Directory fuzzing and parameter discovery notes from CTF Try Out.",
    content: "Notes from Hack The Box CTF Try Out challenges.",
    category: "WRITEUPS",
    folderPath: "Writeups / Hack The Box",
    tags: ["DEMO_SEED", "HTB", "CTF"],
    readTime: "5 min read",
    published: true,
    publishedAt: new Date("2026-12-08"),
  },
  {
    title: "HTB CTF Try Out — Forensics",
    slug: "htb-ctf-try-out-forensics",
    excerpt: "Recovering hidden strings and timestamps from challenge artifacts.",
    content: "Used strings, file, and exiftool to locate the flag.",
    category: "WRITEUPS",
    folderPath: "Writeups / Hack The Box",
    tags: ["DEMO_SEED", "HTB", "Forensics"],
    readTime: "4 min read",
    published: true,
    publishedAt: new Date("2026-12-09"),
  },
  {
    title: "Wireshark DNS Anomaly Filter",
    slug: "wireshark-dns-anomaly-filter",
    excerpt: "Useful display filters for catching DNS tunneling and C2 beacons.",
    content: "Use dns.qry.name.len > 40 and inspect TXT record spikes.",
    category: "LABS",
    folderPath: "Labs / Wireshark",
    tags: ["DEMO_SEED", "Wireshark", "PCAP"],
    readTime: "3 min read",
    published: true,
    publishedAt: new Date("2026-12-10"),
  },
  {
    title: "Wireshark TCP Stream Follow",
    slug: "wireshark-tcp-stream-follow",
    excerpt: "Reassembling cleartext HTTP and custom protocol sessions.",
    content: "Right-click any packet and choose Follow > TCP Stream.",
    category: "LABS",
    folderPath: "Labs / Wireshark",
    tags: ["DEMO_SEED", "Wireshark", "TCP"],
    readTime: "3 min read",
    published: true,
    publishedAt: new Date("2026-12-11"),
  },
  {
    title: "Root Level Portfolio Architecture",
    slug: "root-level-portfolio-architecture",
    excerpt: "Top-level briefing with no folderPath so it renders at /blog/root-level-portfolio-architecture.",
    content: "This post has an empty folderPath, so it lives directly under /blog.",
    category: "ENGINEERING",
    folderPath: "",
    tags: ["DEMO_SEED", "Next.js", "MongoDB"],
    readTime: "4 min read",
    published: true,
    publishedAt: new Date("2026-12-12"),
  },
];

async function run() {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("MONGODB_URI not found in .env.local");
  await mongoose.connect(uri);

  if (process.argv.includes("--clean")) {
    const res = await Blog.deleteMany({ tags: "DEMO_SEED" });
    console.log(`Removed ${res.deletedCount} DEMO_SEED blogs.`);
    await mongoose.disconnect();
    return;
  }

  for (const t of DEMO_TAXONOMY) {
    await Category.updateOne(
      { scope: t.scope as any, kind: t.kind as any, name: t.name },
      { $setOnInsert: t },
      { upsert: true }
    );
  }

  await Blog.deleteMany({ tags: "DEMO_SEED" });
  const inserted = await Blog.insertMany(DEMO_BLOGS);
  console.log(`Seeded ${inserted.length} DEMO_SEED blogs across nested folders.`);
  await mongoose.disconnect();
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});

