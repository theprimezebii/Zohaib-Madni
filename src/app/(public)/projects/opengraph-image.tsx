import { ImageResponse } from "next/og";

export const runtime = "nodejs";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function SectionOG() {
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
          background: "linear-gradient(135deg, #070b10 0%, #0d1520 62%, #07222b 100%)",
          color: "#e6edf3",
          fontFamily: "system-ui, sans-serif",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 22, color: "#00ff66" }}>
          <span>ZOLF // NEXUS · PROJECT ARCHIVE</span>
          <span>zohaibmadni.vercel.app</span>
        </div>
        <div style={{ fontSize: 60, fontWeight: 700 }}>Zohaib Madni</div>
        <div style={{ fontSize: 26, color: "#38bdf8" }}>Systems, Security Tools & Builds</div>
      </div>
    ),
    { ...size }
  );
}
