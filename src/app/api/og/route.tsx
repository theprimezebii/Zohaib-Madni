import { ImageResponse } from "next/og";

export const runtime = "edge";

const SMALL_ICON_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none">
  <rect width="64" height="64" rx="10" fill="#0f172a"/>
  <rect x="6" y="6" width="52" height="52" rx="6" stroke="#334155" stroke-width="2"/>
  <path d="M16 18H48L22 46H48" stroke="#ffffff" stroke-width="5.5" stroke-linecap="square" stroke-linejoin="miter"/>
  <path d="M44 14H50V20M14 44H20V50" stroke="#ff4d00" stroke-width="3" stroke-linecap="square"/>
</svg>`;

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  if (searchParams.get("small") === "1" || searchParams.get("square") === "1") {
    return new Response(SMALL_ICON_SVG, {
      headers: {
        "Content-Type": "image/svg+xml; charset=utf-8",
        "Cache-Control": "public, max-age=86400, immutable",
      },
    });
  }

  const title = (searchParams.get("title") || "Zohaib Madni").slice(0, 80);
  const tag = (searchParams.get("tag") || "SECURITY PORTFOLIO").slice(0, 28);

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
          padding: "28px",
          position: "relative",
          fontFamily: "system-ui, -apple-system, sans-serif",
        }}
      >
        <div
          style={{
            position: "absolute",
            right: 18,
            bottom: 18,
            width: "100%",
            height: "100%",
            border: "3px solid #00d4ff",
          }}
        />
        <div
          style={{
            width: "100%",
            height: "100%",
            background: "#0b1220",
            border: "1px solid #1e293b",
            padding: "40px 48px",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
              <div
                style={{
                  width: 56,
                  height: 56,
                  border: "2px solid #334155",
                  boxShadow: "4px 4px 0 #00d4ff",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "#ffffff",
                  fontSize: 28,
                  fontWeight: 900,
                }}
              >
                Z
              </div>
              <div style={{ display: "flex", flexDirection: "column" }}>
                <div style={{ display: "flex", gap: 8, fontSize: 26, fontWeight: 900, letterSpacing: "0.14em", color: "#ffffff" }}>
                  <span>ZOLF</span>
                  <span style={{ color: "#00d4ff" }}>//</span>
                  <span>NEXUS</span>
                </div>
                <div style={{ fontSize: 13, letterSpacing: "0.24em", color: "#94a3b8", marginTop: 4 }}>
                  SYS.SPEC
                </div>
              </div>
            </div>

            <div
              style={{
                background: "#00d4ff",
                color: "#050911",
                fontSize: 15,
                fontWeight: 900,
                letterSpacing: "0.18em",
                padding: "11px 22px",
              }}
            >
              {tag}
            </div>
          </div>

          <div style={{ borderLeft: "5px solid #00d4ff", paddingLeft: 28, display: "flex", flexDirection: "column", gap: 12 }}>
            <div style={{ fontSize: 68, fontWeight: 900, color: "#ffffff", lineHeight: 1.05, letterSpacing: "-0.02em" }}>
              {title}
            </div>
            <div style={{ fontSize: 24, color: "#cbd5e1", lineHeight: 1.35 }}>
              Offensive Security | SOC | GuardLoop | CTFs
            </div>
          </div>

          <div
            style={{
              borderTop: "1px solid #1e293b",
              paddingTop: 18,
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              fontSize: 19,
            }}
          >
            <span style={{ color: "#00d4ff" }}>zohaibmadni.pages.dev</span>
            <span style={{ color: "#64748b", letterSpacing: "0.18em" }}>ZOHAIB MADNI | SYS.SPEC</span>
          </div>
        </div>
      </div>
    ),
    { width: 1200, height: 630 }
  );
}
