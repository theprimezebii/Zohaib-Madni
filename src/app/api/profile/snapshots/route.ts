import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db/connect";
import { Profile } from "@/lib/models/Profile";
import { ProfileSnapshot } from "@/lib/models/ProfileSnapshot";
import { getSession } from "@/lib/auth/session";

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  await connectDB();
  const snapshots = await ProfileSnapshot.find()
    .sort({ createdAt: -1 })
    .select("name createdAt")
    .lean();

  return NextResponse.json(snapshots);
}

export async function POST(req: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  await connectDB();
  const body = await req.json().catch(() => ({}));
  const name =
    typeof body.name === "string" && body.name.trim()
      ? body.name.trim()
      : `Snapshot ${new Date().toLocaleString()}`;

  const current = await Profile.findOne({ key: "primary" }).lean();
  if (!current) {
    return NextResponse.json({ error: "No profile found to snapshot." }, { status: 404 });
  }

  const { _id, __v, ...cleanData } = current as unknown as Record<string, unknown>;
  void _id;
  void __v;

  const created = await ProfileSnapshot.create({ name, data: cleanData });
  return NextResponse.json({
    _id: created._id,
    name: created.name,
    createdAt: created.createdAt,
  });
}

