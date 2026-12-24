import { getSession } from "@/lib/auth/session";
import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db/connect";
import { GalleryItem } from "@/lib/models/GalleryItem";

async function updateGalleryItem(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await connectDB();
    const { id } = await context.params;
    const body = await req.json();

    const update: Record<string, unknown> = {};
    if (body.title !== undefined) update.title = String(body.title).trim();
    if (body.caption !== undefined) update.caption = String(body.caption).trim();
    if (body.imageUrl !== undefined) update.imageUrl = String(body.imageUrl).trim();
    if (body.category !== undefined) update.category = body.category;
    if (body.eventName !== undefined) update.eventName = String(body.eventName).trim();
    if (body.subEvent !== undefined) update.subEvent = String(body.subEvent).trim();
    if (body.eventDate !== undefined) update.eventDate = String(body.eventDate).trim();
    if (body.location !== undefined) update.location = String(body.location).trim();
    if (body.featured !== undefined) update.featured = Boolean(body.featured);
    if (body.order !== undefined) update.order = Number(body.order) || 0;
    if (body.tags !== undefined) {
      update.tags = Array.isArray(body.tags)
        ? body.tags
        : String(body.tags)
            .split(",")
            .map((t) => t.trim())
            .filter(Boolean);
    }

    const updated = await GalleryItem.findByIdAndUpdate(id, update, { new: true }).lean();
    if (!updated) {
      return NextResponse.json({ error: "Gallery item not found" }, { status: 404 });
    }
    return NextResponse.json(updated);
  } catch (err) {
    console.error("UPDATE /api/gallery/[id] error:", err);
    return NextResponse.json({ error: "Failed to update gallery item" }, { status: 500 });
  }
}

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  return updateGalleryItem(req, context);
}

export async function PUT(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  return updateGalleryItem(req, context);
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    await connectDB();
    const { id } = await context.params;
    const deleted = await GalleryItem.findByIdAndDelete(id).lean();
    if (!deleted) {
      return NextResponse.json({ error: "Gallery item not found" }, { status: 404 });
    }
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("DELETE /api/gallery/[id] error:", err);
    return NextResponse.json({ error: "Failed to delete gallery item" }, { status: 500 });
  }
}