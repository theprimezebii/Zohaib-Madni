import { getSession } from "@/lib/auth/session";
﻿import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db/connect";
import { Category } from "@/lib/models/Category";

const DEFAULTS: Record<string, Record<string, string[]>> = {
  gallery: {
    category: ["EVENTS", "CERTS & AWARDS", "LABS & CTFs", "PROJECTS"],
    event: [],
    subevent: ["Day 01", "Day 02", "Keynote", "Closing Ceremony"],
  },
  projects: {
    category: ["CYBERSECURITY", "FULL-STACK", "AI AGENTS", "NETWORKING"],
    event: [],
    subevent: [],
  },
  blogs: {
    category: ["CYBERSECURITY", "WRITEUPS", "SOC NOTES", "ENGINEERING"],
    event: [],
    subevent: [
      "Writeups / TryHackMe / Advent of Cyber 2026",
      "Writeups / Hack The Box",
      "Labs / Wireshark",
    ],
  },
};

export async function GET(req: Request) {
  await connectDB();
  const { searchParams } = new URL(req.url);
  const scope = (searchParams.get("scope") || "gallery").toLowerCase();
  const kind = (searchParams.get("kind") || "category").toLowerCase();

  const defaults = DEFAULTS[scope]?.[kind] || [];
  const saved = await Category.find({ scope: scope as any, kind: kind as any }).sort({ name: 1 }).lean();

  const savedList = saved.map((c) => ({
    _id: String(c._id),
    name: c.name,
    isCustom: true,
  }));

  const defaultList = defaults
    .filter((d) => !savedList.some((s) => s.name.toLowerCase() === d.toLowerCase()))
    .map((name) => ({ _id: `default-${kind}-${name}`, name, isCustom: false }));

  return NextResponse.json([...defaultList, ...savedList]);
}

export async function POST(req: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  await connectDB();
  const body = await req.json().catch(() => ({}));
  const scope = String(body.scope || "gallery").toLowerCase();
  const kind = String(body.kind || "category").toLowerCase();
  const rawName = String(body.name || "").trim();
  const name = kind === "category" ? rawName.toUpperCase() : rawName;

  if (!["gallery", "projects", "blogs"].includes(scope)) {
    return NextResponse.json({ error: "Invalid scope." }, { status: 400 });
  }
  if (!["category", "event", "subevent"].includes(kind)) {
    return NextResponse.json({ error: "Invalid kind." }, { status: 400 });
  }
  if (name.length < 2 || name.length > 120) {
    return NextResponse.json(
      { error: "Name must be between 2 and 120 characters." },
      { status: 400 }
    );
  }

  const existing = await Category.findOne({ scope: scope as any, kind: kind as any, name }).lean();
  if (existing) {
    return NextResponse.json({ _id: String(existing._id), name, isCustom: true });
  }

  const created = await Category.create({ scope: scope as any, kind: kind as any, name } as any);
  return NextResponse.json(
    { _id: String(created._id), name: created.name, isCustom: true },
    { status: 201 }
  );
}

export async function DELETE(req: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  await connectDB();
  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id || id.startsWith("default-")) {
    return NextResponse.json(
      { error: "Only custom items can be deleted." },
      { status: 400 }
    );
  }

  await Category.findByIdAndDelete(id);
  return NextResponse.json({ ok: true });
}
