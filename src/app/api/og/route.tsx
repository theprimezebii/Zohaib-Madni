import { ImageResponse } from "next/og";

export const runtime = "edge";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const title = (searchParams.get("title") || "Zohaib Madni").slice(0, 72);
  const tag = (searchParams.get("tag") || "SECURITY PORTFOLIO").slice(0, 28);
  const square = searchParams.get("square") === "1";
  const width = square ? 1080 : 1200;
  const height = square ? 1080 : 630;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#070c14",
          padding: square ? "48px" : "36px",
          position: "relative",
          fontFamily: "system-ui, -apple-system, sans-serif",
        }}
      >
        <div
          style={{
            position: "absolute",
            right: square ? 34 : 26,
            bottom: square ? 34 : 26,
            width: "100%",
            height: "100%",
            border: "3px solid #00d4ff",
            pointerEvents: "none",
          }}
        />
        <div
          style={{
            width: "100%",
            height: "100%",
            background: "#0b1220",
            border: "1px solid #1e293b",
            padding: square ? "52px" : "44px 52px",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 16 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
              <div
                style={{
                  width: 52,
                  height: 52,
                  border: "2px solid #334155",
                  boxShadow: "4px 4px 0 #00d4ff",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "#ffffff",
                  fontSize: 26,
                  fontWeight: 800,
                }}
              >
                Z
              </div>
              <div style={{ fontSize: 22, fontWeight: 800, letterSpacing: "0.14em", color: "#ffffff" }}>
                ZOLF // NEXUS
              </div>
            </div>
            <div
              style={{
                background: "#00d4ff",
                color: "#050911",
                fontSize: 14,
                fontWeight: 800,
                letterSpacing: "0.16em",
                padding: "10px 18px",
              }}
            >
              {tag}
            </div>
          </div>

          <div
            style={{
              width: square ? 780 : 620,
              maxWidth: "100%",
              margin: "0 auto",
              borderLeft: "5px solid #00d4ff",
              paddingLeft: 28,
              display: "flex",
              flexDirection: "column",
              gap: 12,
            }}
          >
            <div style={{ fontSize: square ? 76 : 64, fontWeight: 800, color: "#ffffff", lineHeight: 1.06 }}>
              {title}
            </div>
          </div>

          <div
            style={{
              borderTop: "1px solid #1e293b",
              paddingTop: 18,
              display: "flex",
              justifyContent: "space-between",
              fontSize: 18,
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
