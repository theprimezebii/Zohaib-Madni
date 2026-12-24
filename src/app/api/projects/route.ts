import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db/connect";
import { Project } from "@/lib/models/Project";
import { getSession } from "@/lib/auth/session";
import { projectSchema } from "@/lib/validators/schemas";

export async function GET() {
  await connectDB();
  const items = await Project.find().sort({ order: 1, createdAt: -1 }).lean();
  return NextResponse.json(items);
}

export async function POST(req: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const parsed = projectSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  await connectDB();
  const created = await Project.create(parsed.data);
  return NextResponse.json(created, { status: 201 });
}