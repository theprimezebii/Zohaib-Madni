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

const CLEAN_TAXONOMY = [
  { scope: "blogs", kind: "category", name: "TRYHACKME" },
  { scope: "blogs", kind: "category", name: "HACKTHEBOX" },
  { scope: "blogs", kind: "subevent", name: "Try Hack Me" },
  { scope: "blogs", kind: "subevent", name: "Try Hack Me / Advent of Cyber 2026" },
  { scope: "blogs", kind: "subevent", name: "Hack the Box" },
];

const CLEAN_BLOGS = [
  // Try Hack Me -> Advent of Cyber 2026 -> 2 Side Quest blogs
  {
    title: "Side Quest Day 1",
    slug: "side-quest-day-1",
    excerpt: "TryHackMe Advent of Cyber 2026 Side Quest Day 1 walkthrough and key findings.",
    content: "Full writeup for Side Quest Day 1 under Try Hack Me / Advent of Cyber 2026.",
    category: "TRYHACKME",
    folderPath: "Try Hack Me / Advent of Cyber 2026",
    tags: ["TryHackMe", "Advent of Cyber 2026", "Side Quest"],
    readTime: "4 min read",
    published: true,
    publishedAt: new Date("2026-12-20"),
  },
  {
    title: "Side Quest Day 2",
    slug: "side-quest-day-2",
    excerpt: "TryHackMe Advent of Cyber 2026 Side Quest Day 2 walkthrough and key findings.",
    content: "Full writeup for Side Quest Day 2 under Try Hack Me / Advent of Cyber 2026.",
    category: "TRYHACKME",
    folderPath: "Try Hack Me / Advent of Cyber 2026",
    tags: ["TryHackMe", "Advent of Cyber 2026", "Side Quest"],
    readTime: "5 min read",
    published: true,
    publishedAt: new Date("2026-12-21"),
  },
  // Hack the Box -> Direct blogs inside /blog/hack-the-box
  {
    title: "HTB CTF Try Out — Web Recon",
    slug: "htb-ctf-try-out-web-recon",
    excerpt: "Directory fuzzing, endpoint discovery, and request inspection from Hack The Box.",
    content: "Full walkthrough for Hack The Box Web Recon inside /blog/hack-the-box.",
    category: "HACKTHEBOX",
    folderPath: "Hack the Box",
    tags: ["HTB", "Web", "Recon"],
    readTime: "4 min read",
    published: true,
    publishedAt: new Date("2026-12-22"),
  },
  {
    title: "HTB CTF Try Out — Forensics",
    slug: "htb-ctf-try-out-forensics",
    excerpt: "Extracting hidden artifacts and analyzing metadata in Hack The Box challenges.",
    content: "Full walkthrough for Hack The Box Forensics inside /blog/hack-the-box.",
    category: "HACKTHEBOX",
    folderPath: "Hack the Box",
    tags: ["HTB", "Forensics", "CTF"],
    readTime: "5 min read",
    published: true,
    publishedAt: new Date("2026-12-23"),
  },
];

async function run() {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("MONGODB_URI not found in .env.local");
  await mongoose.connect(uri);

  // 1. Remove ALL old blogs and blog taxonomy entries
  await Blog.deleteMany({});
  await Category.deleteMany({ scope: "blogs" });

  // 2. Insert clean taxonomy and blogs
  await Category.insertMany(CLEAN_TAXONOMY);
  const inserted = await Blog.insertMany(CLEAN_BLOGS);

  console.log(`Cleared old blogs. Seeded ${inserted.length} clean blogs (Try Hack Me & Hack the Box).`);
  await mongoose.disconnect();
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
