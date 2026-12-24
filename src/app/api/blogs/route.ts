import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db/connect";
import { Blog } from "@/lib/models/Blog";
import { getSession } from "@/lib/auth/session";
import { blogSchema } from "@/lib/validators/schemas";

export async function GET(req: Request) {
  await connectDB();
  const { searchParams } = new URL(req.url);
  const all = searchParams.get("all") === "1";
  const session = all ? await getSession() : null;
  const filter = all && session ? {} : { published: true };
  const items = await Blog.find(filter).sort({ publishedAt: -1, createdAt: -1 }).lean();
  return NextResponse.json(items);
}

export async function POST(req: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const parsed = blogSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  await connectDB();
  const created = await Blog.create({
    ...parsed.data,
    publishedAt: parsed.data.published ? new Date() : null,
  });
  return NextResponse.json(created, { status: 201 });
}