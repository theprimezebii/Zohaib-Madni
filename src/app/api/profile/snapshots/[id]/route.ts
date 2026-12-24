import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { connectDB } from "@/lib/db/connect";
import { Profile } from "@/lib/models/Profile";
import { ProfileSnapshot } from "@/lib/models/ProfileSnapshot";
import { getSession } from "@/lib/auth/session";

export async function POST(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await context.params;
  await connectDB();

  const snap = await ProfileSnapshot.findById(id).lean();
  if (!snap) {
    return NextResponse.json({ error: "Snapshot not found." }, { status: 404 });
  }

  const updated = await Profile.findOneAndUpdate(
    { key: "primary" },
    { $set: { ...(snap.data as Record<string, unknown>), key: "primary" } },
    { upsert: true, returnDocument: "after", strict: false }
  ).lean();

  revalidatePath("/", "layout");
  return NextResponse.json({ ok: true, profile: updated });
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await context.params;
  await connectDB();

  await ProfileSnapshot.findByIdAndDelete(id);
  return NextResponse.json({ ok: true });
}
