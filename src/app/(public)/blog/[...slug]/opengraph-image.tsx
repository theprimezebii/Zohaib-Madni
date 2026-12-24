import { ImageResponse } from "next/og";

export const runtime = "edge";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function BlogOG({ params }: { params: Promise<{ slug: string[] }> }) {
  const { slug } = await params;
  const title = decodeURIComponent((slug ?? []).join(" / ")).replace(/[-_]+/g, " ") || "Dispatch";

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
          background: "linear-gradient(135deg, #070b10 0%, #101826 65%, #091d1a 100%)",
          color: "#e6edf3",
          fontFamily: "system-ui, sans-serif",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 22, color: "#00ff66" }}>
          <span>ZOLF // NEXUS · LOG</span>
          <span>zohaibmadni.vercel.app</span>
        </div>
        <div style={{ fontSize: 52, fontWeight: 700, textTransform: "capitalize" }}>{title}</div>
        <div style={{ fontSize: 22, color: "#9fb0c3" }}>Technical Notes · Security · Systems</div>
      </div>
    ),
    { ...size }
  );
}
