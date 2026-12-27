import { ImageResponse } from "next/og";
import { connectDB } from "@/lib/db/connect";
import { Profile } from "@/lib/models/Profile";

export interface OgPalette {
  accent: string;
  bgDark: string;
  surface: string;
  ink: string;
  glow: string;
  secondaryGlow: string;
}

export const OG_THEMES: Record<string, OgPalette> = {
  original: {
    accent: "#ff4d00",
    bgDark: "#060913",
    surface: "#0f172a",
    ink: "#020617",
    glow: "rgba(255, 77, 0, 0.22)",
    secondaryGlow: "rgba(56, 189, 248, 0.14)",
  },
  snow: {
    accent: "#38bdf8",
    bgDark: "#060b14",
    surface: "#0f172a",
    ink: "#020617",
    glow: "rgba(56, 189, 248, 0.22)",
    secondaryGlow: "rgba(186, 230, 253, 0.14)",
  },
  cyber: {
    accent: "#00ff66",
    bgDark: "#05090d",
    surface: "#0b141a",
    ink: "#02060a",
    glow: "rgba(0, 255, 102, 0.20)",
    secondaryGlow: "rgba(0, 229, 255, 0.14)",
  },
  embers: {
    accent: "#f97316",
    bgDark: "#0b0706",
    surface: "#17100e",
    ink: "#070403",
    glow: "rgba(249, 115, 22, 0.24)",
    secondaryGlow: "rgba(239, 68, 68, 0.14)",
  },
  emerald: {
    accent: "#10b981",
    bgDark: "#050c0a",
    surface: "#0b1713",
    ink: "#020705",
    glow: "rgba(16, 185, 129, 0.22)",
    secondaryGlow: "rgba(52, 211, 153, 0.12)",
  },
  cad: {
    accent: "#3b82f6",
    bgDark: "#050a14",
    surface: "#0c1628",
    ink: "#02050c",
    glow: "rgba(59, 130, 246, 0.22)",
    secondaryGlow: "rgba(147, 197, 253, 0.14)",
  },
  "eid-fitr": {
    accent: "#eab308",
    bgDark: "#060b0f",
    surface: "#0d171f",
    ink: "#030609",
    glow: "rgba(234, 179, 8, 0.22)",
    secondaryGlow: "rgba(16, 185, 129, 0.16)",
  },
  "eid-adha": {
    accent: "#f59e0b",
    bgDark: "#08090c",
    surface: "#12151c",
    ink: "#030406",
    glow: "rgba(245, 158, 11, 0.22)",
    secondaryGlow: "rgba(16, 185, 129, 0.14)",
  },
  scanline: {
    accent: "#22d3ee",
    bgDark: "#04080d",
    surface: "#0a131c",
    ink: "#020408",
    glow: "rgba(34, 211, 238, 0.22)",
    secondaryGlow: "rgba(14, 165, 233, 0.14)",
  },
  pcb: {
    accent: "#22c55e",
    bgDark: "#040a06",
    surface: "#0a170e",
    ink: "#020603",
    glow: "rgba(34, 197, 94, 0.22)",
    secondaryGlow: "rgba(234, 179, 8, 0.12)",
  },
  glass: {
    accent: "#a78bfa",
    bgDark: "#07060f",
    surface: "#110f21",
    ink: "#03020a",
    glow: "rgba(167, 139, 250, 0.22)",
    secondaryGlow: "rgba(56, 189, 248, 0.14)",
  },
  forge: {
    accent: "#ef4444",
    bgDark: "#0b0607",
    surface: "#170d0f",
    ink: "#060304",
    glow: "rgba(239, 68, 68, 0.24)",
    secondaryGlow: "rgba(249, 115, 22, 0.14)",
  },
  marvel: {
    accent: "#16a34a",
    bgDark: "#040a06",
    surface: "#0b1710",
    ink: "#020503",
    glow: "rgba(22, 163, 74, 0.26)",
    secondaryGlow: "rgba(74, 222, 128, 0.12)",
  },
};

export function resolveOgPalette(themeName?: string): OgPalette {
  if (!themeName) return OG_THEMES.original;
  const key = themeName.trim().toLowerCase();
  return OG_THEMES[key] || OG_THEMES.original;
}

let cachedTheme: { value: string; expiresAt: number } | null = null;
const ogPngCache = new Map<string, { buf: ArrayBuffer; expiresAt: number }>();

export function clearOgCache() {
  cachedTheme = null;
  ogPngCache.clear();
}

export async function getActiveFlavorTheme(): Promise<string> {
  const now = Date.now();
  if (cachedTheme && now < cachedTheme.expiresAt) {
    return cachedTheme.value;
  }
  try {
    await connectDB();
    const profile = await Profile.findOne()
      .select("flavorTheme")
      .lean<{ flavorTheme?: string } | null>();
    const value = profile?.flavorTheme || "original";
    cachedTheme = { value, expiresAt: now + 60_000 };
    return value;
  } catch {
    return cachedTheme?.value || "original";
  }
}

export interface OgCardOptions {
  title: string;
  subtitle?: string;
  tag?: string;
  tags?: string[];
  footerRight?: string;
  theme?: string;
  accent?: string;
}

export async function renderOgCard({
  title,
  subtitle = "",
  tag = "DISPATCH",
  tags = [],
  footerRight = "ZOHAIB MADNI · SYS.SPEC",
  theme,
  accent,
}: OgCardOptions) {
  const activeTheme = theme || (await getActiveFlavorTheme());
  const basePalette = resolveOgPalette(activeTheme);
  const palette: OgPalette = accent
    ? { ...basePalette, accent }
    : basePalette;

  const safeTitle = (title || "ZOLF // NEXUS").trim();
  const safeTag = (tag || "DISPATCH").toUpperCase();
  const cleanTags = tags.map((t) => t.trim()).filter(Boolean).slice(0, 4);

  const cacheKey = JSON.stringify([activeTheme, palette.accent, safeTitle, subtitle, safeTag, cleanTags, footerRight]);
  const cachedPng = ogPngCache.get(cacheKey);
  if (cachedPng && Date.now() < cachedPng.expiresAt) {
    return new Response(cachedPng.buf.slice(0), {
      headers: {
        "Content-Type": "image/png",
        "Cache-Control": "public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800",
        "X-OG-Cache": "HIT",
      },
    });
  }

  const titleSize =
    safeTitle.length > 52 ? 84 : safeTitle.length > 30 ? 104 : 128;

  const imgRes = new ImageResponse(
    (
      <div
        style={{
          height: "100%",
          width: "100%",
          display: "flex",
          backgroundColor: palette.bgDark,
          backgroundImage: `radial-gradient(circle at 85% 15%, ${palette.glow}, transparent 45%), radial-gradient(circle at 12% 88%, ${palette.secondaryGlow}, transparent 40%), linear-gradient(rgba(148, 163, 184, 0.09) 2px, transparent 2px), linear-gradient(90deg, rgba(148, 163, 184, 0.09) 2px, transparent 2px)`,
          backgroundSize: "100% 100%, 100% 100%, 80px 80px, 80px 80px",
          padding: "88px 104px",
          fontFamily: "sans-serif",
          color: "#f8fafc",
        }}
      >
        {/* Main Brutalist Blueprint Card */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            width: "100%",
            height: "100%",
            backgroundColor: palette.surface,
            border: "4px solid #334155",
            boxShadow: `20px 20px 0 ${palette.accent}`,
            padding: "88px 104px",
          }}
        >
          {/* Top Bar: Exact NexusLogo Mark + Category Badge */}
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              width: "100%",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "36px" }}>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  width: "104px",
                  height: "104px",
                  backgroundColor: palette.ink,
                  border: "4px solid #334155",
                  boxShadow: `8px 8px 0 ${palette.accent}`,
                }}
              >
                <svg viewBox="0 0 32 32" width="64" height="64" fill="none">
                  <path
                    d="M7 8H25L10 24H25"
                    stroke="#ffffff"
                    strokeWidth="3.2"
                    strokeLinecap="square"
                  />
                  <circle cx="25" cy="8" r="2.3" fill={palette.accent} />
                </svg>
              </div>

              <div style={{ display: "flex", flexDirection: "column" }}>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    fontSize: 48,
                    fontWeight: 900,
                    letterSpacing: "0.14em",
                    color: "#ffffff",
                  }}
                >
                  <span>ZOLF</span>
                  <span style={{ color: palette.accent, margin: "0 16px" }}>
                    //
                  </span>
                  <span>NEXUS</span>
                </div>
                <span
                  style={{
                    fontSize: 26,
                    fontWeight: 700,
                    letterSpacing: "0.24em",
                    color: "#94a3b8",
                    marginTop: "6px",
                  }}
                >
                  SYS.SPEC
                </span>
              </div>
            </div>

            <div
              style={{
                display: "flex",
                alignItems: "center",
                padding: "16px 36px",
                backgroundColor: palette.accent,
                color: "#ffffff",
                fontSize: 30,
                fontWeight: 800,
                letterSpacing: "0.18em",
              }}
            >
              {safeTag}
            </div>
          </div>

          {/* Center Title Block */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              borderLeft: `10px solid ${palette.accent}`,
              paddingLeft: "56px",
            }}
          >
            <h1
              style={{
                fontSize: titleSize,
                fontWeight: 900,
                lineHeight: 1.08,
                letterSpacing: "-0.02em",
                color: "#ffffff",
                margin: 0,
              }}
            >
              {safeTitle}
            </h1>

            {subtitle ? (
              <p
                style={{
                  fontSize: 46,
                  lineHeight: 1.35,
                  color: "#cbd5e1",
                  margin: "32px 0 0 0",
                  maxWidth: "1760px",
                }}
              >
                {subtitle}
              </p>
            ) : null}

            {cleanTags.length > 0 ? (
              <div
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  gap: "20px",
                  marginTop: "44px",
                }}
              >
                {cleanTags.map((t) => (
                  <span
                    key={t}
                    style={{
                      fontSize: 30,
                      fontWeight: 700,
                      letterSpacing: "0.08em",
                      textTransform: "uppercase",
                      color: "#f1f5f9",
                      backgroundColor: palette.ink,
                      border: "2px solid #475569",
                      padding: "12px 28px",
                    }}
                  >
                    {t}
                  </span>
                ))}
              </div>
            ) : null}
          </div>

          {/* Bottom Bar */}
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              width: "100%",
              paddingTop: "36px",
              borderTop: "2px solid #334155",
            }}
          >
            <span
              style={{
                fontSize: 40,
                fontWeight: 800,
                color: palette.accent,
                letterSpacing: "0.06em",
              }}
            >
              zohaibmadni.pages.dev
            </span>
            <span
              style={{
                fontSize: 28,
                fontWeight: 700,
                color: "#94a3b8",
                letterSpacing: "0.18em",
              }}
            >
              {footerRight}
            </span>
          </div>
        </div>
      </div>
    ),
    {
      width: 2400,
      height: 1260,
    }
  );

  const buf = await imgRes.arrayBuffer();
  ogPngCache.set(cacheKey, { buf, expiresAt: Date.now() + 10 * 60_000 });

  return new Response(buf.slice(0), {
    headers: {
      "Content-Type": "image/png",
      "Cache-Control":
        "public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800",
      "X-OG-Cache": "MISS",
    },
  });
}