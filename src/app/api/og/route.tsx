import { NextRequest } from "next/server";
import { ImageResponse } from "next/og";

export const runtime = "nodejs";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const rawTitle = (searchParams.get("title") || "Zohaib Madni").slice(0, 90);
  const tag = (searchParams.get("tag") || "ZOLF // NEXUS").slice(0, 32);
  const subtitle = (
    searchParams.get("subtitle") || "Software Engineering · Cybersecurity · AI Systems"
  ).slice(0, 110);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "56px 64px",
          background: "linear-gradient(135deg, #070b10 0%, #0d1520 62%, #091d1a 100%)",
          color: "#e6edf3",
          fontFamily: "system-ui, sans-serif",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 22, color: "#00ff66" }}>
          <span>{tag}</span>
          <span>zohaibmadni.vercel.app</span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div style={{ fontSize: 58, fontWeight: 700, lineHeight: 1.12, letterSpacing: "-0.02em" }}>
            {rawTitle}
          </div>
          <div style={{ fontSize: 26, color: "#9fb0c3" }}>{subtitle}</div>
        </div>

        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 20, color: "#38bdf8" }}>
          <span>ZOLF // NEXUS</span>
          <span>Next.js 16 · App Router</span>
        </div>
      </div>
    ),
    { width: 1200, height: 630 }
  );
}
