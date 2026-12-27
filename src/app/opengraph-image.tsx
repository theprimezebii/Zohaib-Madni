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
          background: "#050911",
          color: "#f8fafc",
          position: "relative",
          fontFamily: "system-ui, -apple-system, sans-serif",
        }}
      >
        <div
          style={{
            position: "absolute",
            inset: 0,
            background:
              "radial-gradient(circle at 50% 50%, rgba(16, 185, 129, 0.16), rgba(5, 9, 17, 0.96) 68%)",
          }}
        />
        <div
          style={{
            width: 580,
            height: 580,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            textAlign: "center",
            padding: "36px",
            position: "relative",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
              fontSize: 18,
              letterSpacing: "0.24em",
              textTransform: "uppercase",
              color: "#34d399",
              marginBottom: 18,
            }}
          >
            <span>ZOLF // NEXUS</span>
          </div>

          <div
            style={{
              fontSize: 72,
              fontWeight: 800,
              letterSpacing: "-0.03em",
              lineHeight: 1.05,
              color: "#ffffff",
            }}
          >
            Zohaib Madni
          </div>

          <div
            style={{
              marginTop: 22,
              fontSize: 24,
              color: "#cbd5e1",
              lineHeight: 1.35,
            }}
          >
            Security ? Full-Stack
          </div>

          <div
            style={{
              marginTop: 28,
              fontSize: 18,
              color: "#64748b",
              letterSpacing: "0.08em",
            }}
          >
            zohaibmadni.pages.dev
          </div>
        </div>
      </div>
    ),
    { ...size }
  );
}
