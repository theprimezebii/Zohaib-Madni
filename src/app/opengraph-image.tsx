import { ImageResponse } from "next/og";

export const runtime = "nodejs";
export const alt = "Zohaib Madni — ZOLF // NEXUS";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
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
          background: "linear-gradient(135deg, #070b10 0%, #0d1520 60%, #091d1a 100%)",
          color: "#e6edf3",
          fontFamily: "system-ui, sans-serif",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 22, color: "#00ff66" }}>
          <span>ZOLF // NEXUS</span>
          <span>zohaibmadni.vercel.app</span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div style={{ fontSize: 64, fontWeight: 700, letterSpacing: "-0.02em" }}>
            Zohaib Madni
          </div>
          <div style={{ fontSize: 28, color: "#9fb0c3" }}>
            Software Engineering · Cybersecurity · AI Systems
          </div>
        </div>

        <div style={{ display: "flex", gap: 14, fontSize: 20, color: "#38bdf8" }}>
          <span>Next.js 16</span>
          <span>·</span>
          <span>App Router</span>
          <span>·</span>
          <span>MongoDB</span>
        </div>
      </div>
    ),
    { ...size }
  );
}

