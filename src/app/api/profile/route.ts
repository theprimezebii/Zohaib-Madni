import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { connectDB } from "@/lib/db/connect";
import { Profile } from "@/lib/models/Profile";
import { getSession } from "@/lib/auth/session";

export async function GET() {
  await connectDB();
  const profile = await Profile.findOne({ key: "primary" }).lean();
  if (!profile) {
    return NextResponse.json({ error: "Profile not found." }, { status: 404 });
  }
  return NextResponse.json(profile);
}

export async function PUT(req: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  await connectDB();
  const body = await req.json();
  const updated = await Profile.findOneAndUpdate(
    { key: "primary" },
    { $set: { ...body, key: "primary" } },
    { upsert: true, returnDocument: "after", strict: false }
  ).lean();

  revalidatePath("/", "layout");
  return NextResponse.json(updated);
}
