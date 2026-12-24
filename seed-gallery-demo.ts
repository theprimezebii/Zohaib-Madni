import fs from "fs";
import path from "path";
import mongoose from "mongoose";

// Load .env.local if MONGODB_URI is not already in env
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

import { GalleryItem } from "./src/lib/models/GalleryItem";

const DEMO_ITEMS = [
  // Event 1: AI Hackathon 2026 (3 sub-events)
  {
    title: "Registration & Team Briefing",
    caption: "Morning desk setup and participant check-in on Day 01.",
    imageUrl: "https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1200&q=80",
    category: "EVENTS",
    eventName: "AI Hackathon 2026",
    subEvent: "Day 01",
    eventDate: "2026-10",
    location: "FAST NUCES Islamabad",
    tags: ["DEMO_SEED", "Hackathon", "Day 01"],
    featured: true,
    order: 1,
  },
  {
    title: "Opening Keynote Hall",
    caption: "Main auditorium kick-off session with judges and mentors.",
    imageUrl: "https://images.unsplash.com/photo-1515187029135-18ee286d815b?auto=format&fit=crop&w=1200&q=80",
    category: "EVENTS",
    eventName: "AI Hackathon 2026",
    subEvent: "Day 01",
    eventDate: "2026-10",
    location: "FAST NUCES Islamabad",
    tags: ["DEMO_SEED", "Keynote", "Day 01"],
    featured: false,
    order: 2,
  },
  {
    title: "Sprint Build Tables",
    caption: "Teams prototyping AI workflows during the Day 02 build block.",
    imageUrl: "https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=1200&q=80",
    category: "EVENTS",
    eventName: "AI Hackathon 2026",
    subEvent: "Day 02",
    eventDate: "2026-10",
    location: "FAST NUCES Islamabad",
    tags: ["DEMO_SEED", "Build", "Day 02"],
    featured: false,
    order: 3,
  },
  {
    title: "Mentor Check-in Rounds",
    caption: "Quick architecture reviews between mentoring rounds.",
    imageUrl: "https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&w=1200&q=80",
    category: "EVENTS",
    eventName: "AI Hackathon 2026",
    subEvent: "Day 02",
    eventDate: "2026-10",
    location: "FAST NUCES Islamabad",
    tags: ["DEMO_SEED", "Mentoring", "Day 02"],
    featured: false,
    order: 4,
  },
  {
    title: "Final Pitch & Awards Stage",
    caption: "Closing ceremony and prize distribution with event organizers.",
    imageUrl: "https://images.unsplash.com/photo-1505373877841-8d25f7d46678?auto=format&fit=crop&w=1200&q=80",
    category: "EVENTS",
    eventName: "AI Hackathon 2026",
    subEvent: "Closing Ceremony",
    eventDate: "2026-10",
    location: "FAST NUCES Islamabad",
    tags: ["DEMO_SEED", "Awards", "Closing"],
    featured: false,
    order: 5,
  },

  // Event 2: VMware SOC Home Lab (2 sub-events)
  {
    title: "Isolated VMnet1 Topology",
    caption: "Host-only lab network connecting Kali Linux and Ubuntu Server.",
    imageUrl: "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&w=1200&q=80",
    category: "LABS & CTFs",
    eventName: "VMware SOC Home Lab",
    subEvent: "Network Setup",
    eventDate: "2026-12",
    location: "Rawalpindi, Pakistan",
    tags: ["DEMO_SEED", "VMware", "SOC"],
    featured: true,
    order: 6,
  },
  {
    title: "Packet Capture Triage",
    caption: "Inspecting live TCP streams and DNS anomalies with Wireshark.",
    imageUrl: "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=1200&q=80",
    category: "LABS & CTFs",
    eventName: "VMware SOC Home Lab",
    subEvent: "Packet Capture",
    eventDate: "2026-12",
    location: "Rawalpindi, Pakistan",
    tags: ["DEMO_SEED", "PCAP", "Wireshark"],
    featured: false,
    order: 7,
  },

  // Event 3: GuardLoop FYP Showcase (2 sub-events)
  {
    title: "Governance Dashboard Preview",
    caption: "Dark-mode React + Vite console tracking MITRE ATT&CK findings.",
    imageUrl: "https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1200&q=80",
    category: "PROJECTS",
    eventName: "GuardLoop FYP Showcase",
    subEvent: "UI Snapshots",
    eventDate: "2026-12",
    location: "UIIT, PMAS-AAUR",
    tags: ["DEMO_SEED", "GuardLoop", "UI"],
    featured: true,
    order: 8,
  },
  {
    title: "MAPTA Pipeline Diagram",
    caption: "Multi-agent planning, technical execution, and RAG retrieval flow.",
    imageUrl: "https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=1200&q=80",
    category: "PROJECTS",
    eventName: "GuardLoop FYP Showcase",
    subEvent: "Architecture",
    eventDate: "2026-12",
    location: "UIIT, PMAS-AAUR",
    tags: ["DEMO_SEED", "MAPTA", "RAG"],
    featured: false,
    order: 9,
  },
];

async function run() {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("MONGODB_URI not found in .env.local or environment.");
  await mongoose.connect(uri);

  if (process.argv.includes("--clean")) {
    const res = await GalleryItem.deleteMany({ tags: "DEMO_SEED" });
    console.log(`Removed ${res.deletedCount} DEMO_SEED gallery items.`);
  } else {
    await GalleryItem.deleteMany({ tags: "DEMO_SEED" });
    const inserted = await GalleryItem.insertMany(DEMO_ITEMS);
    console.log(`Inserted ${inserted.length} DEMO_SEED gallery items across 3 events & 7 sub-events.`);
  }
  await mongoose.disconnect();
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});