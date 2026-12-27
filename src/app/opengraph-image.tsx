import { ImageResponse } from "next/og";

export const size = { width: 2400, height: 1260 };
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
          background: "#060b14",
          padding: 72,
          position: "relative",
          fontFamily: "system-ui, -apple-system, sans-serif",
        }}
      >
        <div
          style={{
            position: "absolute",
            right: 48,
            bottom: 48,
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
            padding: "84px 104px",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 28 }}>
              <div
                style={{
                  width: 108,
                  height: 108,
                  border: "4px solid #334155",
                  boxShadow: "8px 8px 0 #00d4ff",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "#ffffff",
                  fontSize: 54,
                  fontWeight: 900,
                }}
              >
                Z
              </div>
              <div style={{ display: "flex", flexDirection: "column" }}>
                <div style={{ display: "flex", gap: 14, fontSize: 52, fontWeight: 900, letterSpacing: "0.14em", color: "#ffffff" }}>
                  <span>ZOLF</span>
                  <span style={{ color: "#00d4ff" }}>//</span>
                  <span>NEXUS</span>
                </div>
                <div style={{ fontSize: 26, letterSpacing: "0.24em", color: "#94a3b8", marginTop: 6 }}>
                  SYS.SPEC
                </div>
              </div>
            </div>

            <div
              style={{
                background: "#00d4ff",
                color: "#050911",
                fontSize: 30,
                fontWeight: 900,
                letterSpacing: "0.18em",
                padding: "22px 42px",
              }}
            >
              SECURITY PORTFOLIO
            </div>
          </div>

          <div
            style={{
              width: 1220,
              maxWidth: "100%",
              margin: "0 auto",
              borderLeft: "10px solid #00d4ff",
              paddingLeft: 56,
              display: "flex",
              flexDirection: "column",
              gap: 24,
            }}
          >
            <div style={{ fontSize: 148, fontWeight: 900, color: "#ffffff", lineHeight: 1.02, letterSpacing: "-0.025em" }}>
              Zohaib Madni
            </div>
            <div style={{ fontSize: 46, color: "#cbd5e1", lineHeight: 1.3 }}>
              Offensive Security | SOC | GuardLoop | CTFs
            </div>
          </div>

          <div
            style={{
              borderTop: "2px solid #1e293b",
              paddingTop: 36,
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              fontSize: 38,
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
