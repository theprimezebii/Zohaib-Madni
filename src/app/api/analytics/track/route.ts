import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db/connect";
import { AnalyticsEvent } from "@/lib/models/AnalyticsEvent";

const BOT_RE = /(bot|crawler|spider|headless|lighthouse|pingdom|uptimer|curl|wget|python-requests)/i;

export async function POST(req: NextRequest) {
  try {
    const ua = req.headers.get("user-agent") || "";
    if (!ua || BOT_RE.test(ua)) {
      return NextResponse.json({ ok: true, skipped: "bot" });
    }

    const body = await req.json().catch(() => ({}));
    const rawPath = typeof body?.path === "string" ? body.path.trim() : "/";
    const path = rawPath.startsWith("/") ? rawPath.slice(0, 200) : `/${rawPath.slice(0, 199)}`;
    if (path.startsWith("/admin")) {
      return NextResponse.json({ ok: true, skipped: "admin" });
    }

    const scope = body?.scope === "BLOG_READ" ? "BLOG_READ" : "PAGE_VIEW";
    const targetKey =
      scope === "BLOG_READ"
        ? String(body?.targetKey || "").trim().toLowerCase().slice(0, 140)
        : path;
    if (scope === "BLOG_READ" && !targetKey) {
      return NextResponse.json({ ok: false, error: "Missing targetKey" }, { status: 400 });
    }

    let deviceId = req.cookies.get("zn_vid")?.value || "";
    const isNewCookie = !deviceId;
    if (!deviceId) {
      deviceId = crypto.randomBytes(16).toString("hex");
    }

    const ip =
      req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      req.headers.get("x-real-ip") ||
      "local";
    const day = new Date().toISOString().slice(0, 10);
    const salt = process.env.ANALYTICS_SALT || process.env.AUTH_SECRET || "zolf-nexus-salt";
    const visitorHash = crypto
      .createHash("sha256")
      .update(`${deviceId}|${ip}|${ua}|${day}|${salt}`)
      .digest("hex");

    await connectDB();

    let counted = false;
    try {
      await AnalyticsEvent.create({ scope, targetKey, visitorHash, day, path });
      counted = true;
    } catch (err: unknown) {
      const code = (err as { code?: number })?.code;
      if (code !== 11000) throw err;
    }

    const res = NextResponse.json({ ok: true, counted });
    if (isNewCookie) {
      res.cookies.set("zn_vid", deviceId, {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        maxAge: 60 * 60 * 24 * 365,
      });
    }
    return res;
  } catch (err) {
    console.error("Analytics track error:", err);
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}