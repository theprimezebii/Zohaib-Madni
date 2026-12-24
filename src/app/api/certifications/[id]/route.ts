import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db/connect";
import { Certification } from "@/lib/models/Certification";
import { getSession } from "@/lib/auth/session";

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const body = await req.json();
  await connectDB();
  const updated = await Certification.findByIdAndUpdate(id, body, { returnDocument: "after" }).lean();
  if (!updated) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(updated);
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  await connectDB();
  await Certification.findByIdAndDelete(id);
  return NextResponse.json({ ok: true });
}