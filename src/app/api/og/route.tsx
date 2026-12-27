import { ImageResponse } from "next/og";

export const runtime = "edge";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const title = (searchParams.get("title") || "Zohaib Madni").slice(0, 72);
  const tag = (searchParams.get("tag") || "ZOLF // NEXUS").slice(0, 28);
  const square = searchParams.get("square") === "1";
  const width = square ? 1080 : 1200;
  const height = square ? 1080 : 630;
  const box = square ? 860 : 560;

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
              "radial-gradient(circle at 50% 50%, rgba(16, 185, 129, 0.16), rgba(5, 9, 17, 0.96) 70%)",
          }}
        />
        <div
          style={{
            width: box,
            height: box,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            textAlign: "center",
            padding: 32,
            position: "relative",
          }}
        >
          <div
            style={{
              fontSize: square ? 24 : 18,
              letterSpacing: "0.24em",
              textTransform: "uppercase",
              color: "#34d399",
              marginBottom: 18,
            }}
          >
            {tag}
          </div>
          <div
            style={{
              fontSize: square ? 78 : 64,
              fontWeight: 800,
              letterSpacing: "-0.03em",
              lineHeight: 1.08,
              color: "#ffffff",
            }}
          >
            {title}
          </div>
          <div
            style={{
              marginTop: 26,
              fontSize: square ? 24 : 18,
              color: "#64748b",
              letterSpacing: "0.08em",
            }}
          >
            zohaibmadni.pages.dev
          </div>
        </div>
      </div>
    ),
    { width, height }
  );
}
