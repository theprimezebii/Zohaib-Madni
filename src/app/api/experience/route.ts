import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db/connect";
import { Experience } from "@/lib/models/Experience";
import { getSession } from "@/lib/auth/session";

export async function GET() {
  await connectDB();
  const items = await Experience.find().sort({ order: 1 }).lean();
  return NextResponse.json(items);
}

export async function POST(req: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  await connectDB();
  const created = await Experience.create(body);
  return NextResponse.json(created, { status: 201 });
}