import { ImageResponse } from "next/og";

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
          alignItems: "center",
          justifyContent: "center",
          background: "#070c14",
          padding: "36px",
          position: "relative",
          fontFamily: "system-ui, -apple-system, sans-serif",
        }}
      >
        <div
          style={{
            position: "absolute",
            right: 26,
            bottom: 26,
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
            padding: "44px 52px",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            position: "relative",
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
                  fontWeight: 800,
                }}
              >
                Z
              </div>
              <div style={{ display: "flex", flexDirection: "column" }}>
                <div style={{ display: "flex", gap: 8, fontSize: 26, fontWeight: 800, letterSpacing: "0.14em", color: "#ffffff" }}>
                  <span>ZOLF</span>
                  <span style={{ color: "#00d4ff" }}>//</span>
                  <span>NEXUS</span>
                </div>
                <div style={{ fontSize: 14, letterSpacing: "0.24em", color: "#94a3b8", marginTop: 4 }}>
                  SYS.SPEC
                </div>
              </div>
            </div>

            <div
              style={{
                background: "#00d4ff",
                color: "#050911",
                fontSize: 16,
                fontWeight: 800,
                letterSpacing: "0.18em",
                padding: "12px 22px",
              }}
            >
              SECURITY PORTFOLIO
            </div>
          </div>

          <div
            style={{
              width: 610,
              maxWidth: "100%",
              margin: "0 auto",
              borderLeft: "5px solid #00d4ff",
              paddingLeft: 28,
              display: "flex",
              flexDirection: "column",
              gap: 14,
            }}
          >
            <div style={{ fontSize: 74, fontWeight: 800, color: "#ffffff", lineHeight: 1.04, letterSpacing: "-0.02em" }}>
              Zohaib Madni
            </div>
            <div style={{ fontSize: 24, color: "#cbd5e1", lineHeight: 1.35 }}>
              Offensive Security | SOC | GuardLoop | CTFs
            </div>
          </div>

          <div
            style={{
              borderTop: "1px solid #1e293b",
              paddingTop: 20,
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              fontSize: 20,
              letterSpacing: "0.06em",
            }}
          >
            <span style={{ color: "#00d4ff" }}>zohaibmadni.pages.dev</span>
            <span style={{ color: "#64748b", letterSpacing: "0.18em" }}>ZOHAIB MADNI | SYS.SPEC</span>
          </div>
        </div>
      </div>
    ),
    { ...size }
  );
}
