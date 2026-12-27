import { ImageResponse } from "next/og";

export const runtime = "edge";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const title = (searchParams.get("title") || "Zohaib Madni").slice(0, 72);
  const tag = (searchParams.get("tag") || "SECURITY PORTFOLIO").slice(0, 28);
  const square = searchParams.get("square") === "1";
  const width = square ? 2160 : 2400;
  const height = square ? 2160 : 1260;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#060b14",
          padding: square ? 96 : 72,
          position: "relative",
          fontFamily: "system-ui, -apple-system, sans-serif",
        }}
      >
        <div
          style={{
            position: "absolute",
            right: square ? 68 : 48,
            bottom: square ? 68 : 48,
            width: "100%",
            height: "100%",
            border: "6px solid #00d4ff",
          }}
        />
        <div
          style={{
            width: "100%",
            height: "100%",
            background: "#0b1220",
            border: "2px solid #1e293b",
            padding: square ? "104px" : "84px 104px",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 32 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 28 }}>
              <div
                style={{
                  width: 104,
                  height: 104,
                  border: "4px solid #334155",
                  boxShadow: "8px 8px 0 #00d4ff",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "#ffffff",
                  fontSize: 52,
                  fontWeight: 900,
                }}
              >
                Z
              </div>
              <div style={{ fontSize: 44, fontWeight: 900, letterSpacing: "0.14em", color: "#ffffff" }}>
                ZOLF // NEXUS
              </div>
            </div>
            <div
              style={{
                background: "#00d4ff",
                color: "#050911",
                fontSize: 28,
                fontWeight: 900,
                letterSpacing: "0.16em",
                padding: "20px 36px",
              }}
            >
              {tag}
            </div>
          </div>

          <div
            style={{
              width: square ? 1560 : 1240,
              maxWidth: "100%",
              margin: "0 auto",
              borderLeft: "10px solid #00d4ff",
              paddingLeft: 56,
              display: "flex",
              flexDirection: "column",
              gap: 24,
            }}
          >
            <div style={{ fontSize: square ? 152 : 128, fontWeight: 900, color: "#ffffff", lineHeight: 1.06 }}>
              {title}
            </div>
          </div>

          <div
            style={{
              borderTop: "2px solid #1e293b",
              paddingTop: 36,
              display: "flex",
              justifyContent: "space-between",
              fontSize: 36,
              color: "#00d4ff",
            }}
          >
            <span>zohaibmadni.pages.dev</span>
            <span style={{ color: "#64748b" }}>SYS.SPEC</span>
          </div>
        </div>
      </div>
    ),
    { width, height }
  );
}
