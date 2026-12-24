import { getSession } from "@/lib/auth/session";
import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db/connect";
import { GalleryItem } from "@/lib/models/GalleryItem";

export async function GET() {
  try {
    await connectDB();
    const items = await GalleryItem.find()
      .sort({ featured: -1, order: 1, createdAt: -1 })
      .lean();
    return NextResponse.json(items);
  } catch (err) {
    console.error("GET /api/gallery error:", err);
    return NextResponse.json({ error: "Failed to load gallery items" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    await connectDB();
    const body = await req.json();

    if (!body?.title || !body?.imageUrl) {
      return NextResponse.json(
        { error: "Title and Image URL are required" },
        { status: 400 }
      );
    }

    const tags = Array.isArray(body.tags)
      ? body.tags
      : String(body.tags || "")
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean);

    const created = await GalleryItem.create({
      title: String(body.title).trim(),
      caption: String(body.caption || "").trim(),
      imageUrl: String(body.imageUrl).trim(),
      category: body.category || "EVENTS",
      eventDate: String(body.eventDate || "").trim(),
      location: String(body.location || "").trim(),
      tags,
      featured: Boolean(body.featured),
      order: Number(body.order) || 0,
    });

    return NextResponse.json(created, { status: 201 });
  } catch (err) {
    console.error("POST /api/gallery error:", err);
    return NextResponse.json({ error: "Failed to create gallery item" }, { status: 500 });
  }
}