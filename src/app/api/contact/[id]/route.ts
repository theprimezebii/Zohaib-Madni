import { getSession } from "@/lib/auth/session";
﻿import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db/connect";
import { Message } from "@/lib/models/Message";

export async function PUT(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const { id } = await context.params;
    const body = await req.json().catch(() => ({}));
    await connectDB();
    const updated = await Message.findByIdAndUpdate(
      id,
      { read: Boolean(body.read) },
      { new: true }
    ).lean();
    if (!updated) {
      return NextResponse.json({ error: "Message not found." }, { status: 404 });
    }
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("PUT /api/contact/[id] error:", err);
    return NextResponse.json({ error: "Failed to update message." }, { status: 500 });
  }
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const { id } = await context.params;
    await connectDB();
    await Message.findByIdAndDelete(id);
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("DELETE /api/contact/[id] error:", err);
    return NextResponse.json({ error: "Failed to delete message." }, { status: 500 });
  }
}
