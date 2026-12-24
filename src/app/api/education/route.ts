import { getSession } from "@/lib/auth/session";
import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db/connect";
import { Education } from "@/lib/models/Education";

export async function GET() {
  try {
    await connectDB();
    const items = await Education.find().sort({ order: 1, createdAt: -1 }).lean();
    return NextResponse.json(items);
  } catch (err) {
    console.error("GET /api/education error:", err);
    return NextResponse.json({ error: "Failed to load education" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    await connectDB();
    const body = await req.json();
    const created = await Education.create({
      degree: String(body.degree || "").trim(),
      institution: String(body.institution || "").trim(),
      period: String(body.period || "").trim(),
      grade: String(body.grade || "").trim(),
      summary: String(body.summary || "").trim(),
      highlights: Array.isArray(body.highlights)
        ? body.highlights
        : String(body.highlights || "")
            .split("\n")
            .map((h) => h.trim())
            .filter(Boolean),
      imageUrl: String(body.imageUrl || "").trim(),
      order: Number(body.order) || 0,
    });
    return NextResponse.json(created, { status: 201 });
  } catch (err) {
    console.error("POST /api/education error:", err);
    return NextResponse.json({ error: "Failed to create education entry" }, { status: 500 });
  }
}