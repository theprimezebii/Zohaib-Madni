import { getSession } from "@/lib/auth/session";
﻿import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db/connect";
import { Message } from "@/lib/models/Message";

const EMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
const NAME_REGEX = /^[a-zA-Z\s'.-]{2,60}$/;

const ALLOWED_TOPICS = new Set([
  "SOC / Cyber Role",
  "Project Collaboration",
  "Freelance / Audit",
  "General Inquiry",
]);

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    await connectDB();
    const docs = await Message.find({}).sort({ createdAt: -1 }).lean();
    return NextResponse.json(
      docs.map((d) => ({
        ...d,
        _id: String(d._id),
        body: (d as { message?: string; body?: string }).message ?? (d as { body?: string }).body ?? "",
      }))
    );
  } catch (err) {
    console.error("GET /api/contact error:", err);
    return NextResponse.json({ error: "Failed to load messages." }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => null);
    if (!body) {
      return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
    }

    const name = String(body.name || "").trim();
    const email = String(body.email || "").trim().toLowerCase();
    const subject = String(body.subject || "").trim().slice(0, 100);
    const topic = ALLOWED_TOPICS.has(body.topic) ? body.topic : "General Inquiry";
    const message = String(body.message || body.body || "").trim();

    if (!NAME_REGEX.test(name)) {
      return NextResponse.json({ error: "Please provide a valid name (2-60 letters)." }, { status: 400 });
    }
    if (!EMAIL_REGEX.test(email)) {
      return NextResponse.json({ error: "Please provide a valid email address." }, { status: 400 });
    }
    if (message.length < 15) {
      return NextResponse.json({ error: "Message must be at least 15 characters." }, { status: 400 });
    }

    await connectDB();
    const created = await Message.create({
      name,
      email,
      subject: subject || topic,
      body: message,
      read: false,
    });

    return NextResponse.json({ ok: true, id: String(created._id) }, { status: 201 });
  } catch (err) {
    console.error("POST /api/contact error:", err);
    return NextResponse.json({ error: "Failed to send message." }, { status: 500 });
  }
}

