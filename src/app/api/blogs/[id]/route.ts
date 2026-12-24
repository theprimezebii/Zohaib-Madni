import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db/connect";
import { Blog } from "@/lib/models/Blog";
import { getSession } from "@/lib/auth/session";

function normalizeFolderOrders(input: unknown): Record<string, number> {
  if (!input || typeof input !== "object") return {};
  const entries =
    input instanceof Map ? Array.from(input.entries()) : Object.entries(input);
  const out: Record<string, number> = {};
  for (const [k, v] of entries) {
    const key = String(k).trim().toLowerCase();
    if (!key) continue;
    if (typeof v === "number" && Number.isFinite(v)) {
      out[key] = Math.trunc(v);
    }
  }
  return out;
}

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const body = await req.json();
  await connectDB();
  const existing = await Blog.findById(id).lean();
  if (!existing) return NextResponse.json({ error: "Not found" }, { status: 404 });

  // Merge existing folderOrders with incoming updates so other folders' keys are preserved
  const existingOrders = normalizeFolderOrders(
    (existing as { folderOrders?: unknown }).folderOrders
  );
  let mergedFolderOrders = existingOrders;

  if (body && typeof body.folderOrders === "object" && body.folderOrders !== null) {
    mergedFolderOrders = { ...existingOrders };
    for (const [rawKey, rawVal] of Object.entries(body.folderOrders)) {
      const key = String(rawKey).trim().toLowerCase();
      if (!key) continue;
      if (rawVal === null || rawVal === "") {
        delete mergedFolderOrders[key];
      } else if (typeof rawVal === "number" && Number.isFinite(rawVal)) {
        mergedFolderOrders[key] = Math.trunc(rawVal);
      }
    }
  }

  const updateData = {
    ...body,
    folderOrders: mergedFolderOrders,
    publishedAt: body.published && !existing.publishedAt ? new Date() : existing.publishedAt,
  };

  const updated = await Blog.findByIdAndUpdate(id, updateData, { returnDocument: "after" }).lean();
  return NextResponse.json(updated);
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  await connectDB();
  await Blog.findByIdAndDelete(id);
  return NextResponse.json({ ok: true });
}
