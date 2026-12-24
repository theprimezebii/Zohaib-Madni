import { getSession } from "@/lib/auth/session";
import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db/connect";
import { Education } from "@/lib/models/Education";

async function updateItem(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await connectDB();
    const { id } = await context.params;
    const body = await req.json();
    const update: Record<string, unknown> = {};
    if (body.degree !== undefined) update.degree = String(body.degree).trim();
    if (body.institution !== undefined) update.institution = String(body.institution).trim();
    if (body.period !== undefined) update.period = String(body.period).trim();
    if (body.grade !== undefined) update.grade = String(body.grade).trim();
    if (body.summary !== undefined) update.summary = String(body.summary).trim();
    if (body.imageUrl !== undefined) update.imageUrl = String(body.imageUrl).trim();
    if (body.order !== undefined) update.order = Number(body.order) || 0;
    if (body.highlights !== undefined) {
      update.highlights = Array.isArray(body.highlights)
        ? body.highlights
        : String(body.highlights)
            .split("\n")
            .map((h) => h.trim())
            .filter(Boolean);
    }
    const updated = await Education.findByIdAndUpdate(id, update, { new: true }).lean();
    if (!updated) {
      return NextResponse.json({ error: "Education entry not found" }, { status: 404 });
    }
    return NextResponse.json(updated);
  } catch (err) {
    console.error("UPDATE /api/education/[id] error:", err);
    return NextResponse.json({ error: "Failed to update education entry" }, { status: 500 });
  }
}

export async function PUT(req: Request, context: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  return updateItem(req, context);
}

export async function PATCH(req: Request, context: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  return updateItem(req, context);
}

export async function DELETE(_req: Request, context: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    await connectDB();
    const { id } = await context.params;
    const deleted = await Education.findByIdAndDelete(id).lean();
    if (!deleted) {
      return NextResponse.json({ error: "Education entry not found" }, { status: 404 });
    }
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("DELETE /api/education/[id] error:", err);
    return NextResponse.json({ error: "Failed to delete education entry" }, { status: 500 });
  }
}