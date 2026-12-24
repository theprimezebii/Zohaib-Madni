import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db/connect";
import { Certificate } from "@/models/Certificate";

function makeSerial() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let part = "";
  for (let i = 0; i < 6; i++) {
    part += chars[Math.floor(Math.random() * chars.length)];
  }
  return `ZN-${part}-26`;
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const name = String(body?.name ?? "").trim().slice(0, 48);
    const role = String(body?.role ?? "").trim().slice(0, 48) || "Guest Operator";
    const email = String(body?.email ?? "").trim().toLowerCase();

    if (!name) {
      return NextResponse.json({ error: "Full name is required." }, { status: 400 });
    }
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ error: "A valid email address is required." }, { status: 400 });
    }

    await connectDB();

    // Prevent duplicate generation from the same email — return existing credential
    const existing = await Certificate.findOne({ email }).lean();
    if (existing) {
      return NextResponse.json({
        alreadyIssued: true,
        certificate: {
          name: existing.name,
          role: existing.role,
          serial: existing.serial,
          issuedOn: existing.issuedOn,
        },
      });
    }

    const issuedOn = new Date().toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });

    const created = await Certificate.create({
      name,
      role,
      email,
      serial: makeSerial(),
      issuedOn,
    });

    return NextResponse.json(
      {
        alreadyIssued: false,
        certificate: {
          name: created.name,
          role: created.role,
          serial: created.serial,
          issuedOn: created.issuedOn,
        },
      },
      { status: 201 }
    );
  } catch (err: unknown) {
    // Handle rare race-condition duplicate key error
    if ((err as { code?: number })?.code === 11000) {
      return NextResponse.json(
        { error: "A credential has already been issued for this email." },
        { status: 409 }
      );
    }
    console.error("POST /api/certificates error:", err);
    return NextResponse.json({ error: "Failed to issue credential." }, { status: 500 });
  }
}