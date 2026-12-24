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
          justifyContent: "center",
          padding: "72px 84px",
          background:
            "radial-gradient(circle at 85% 20%, rgba(0,255,102,0.18), transparent 45%), linear-gradient(135deg, #050811 0%, #0b1320 65%, #07191d 100%)",
          color: "#f1f5f9",
          fontFamily: "system-ui, sans-serif",
          borderTop: "8px solid #ff4d00",
        }}
      >
        <div style={{ fontSize: 22, letterSpacing: "0.22em", color: "#00ff66", marginBottom: 18 }}>
          ZOLF // NEXUS
        </div>
        <div style={{ fontSize: 76, fontWeight: 800, lineHeight: 1.04, letterSpacing: "-0.03em" }}>
          Zohaib Madni
        </div>
        <div style={{ fontSize: 30, color: "#94a3b8", marginTop: 20 }}>
          Offensive Security · SOC Workflows · MAPTA · Next.js
        </div>
        <div style={{ fontSize: 24, color: "#38bdf8", marginTop: 36 }}>
          zohaibmadni.vercel.app
        </div>
      </div>
    ),
    { ...size }
  );
}
