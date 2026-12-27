"use client";

import { useEffect } from "react";

const ALLOWED_THEMES = [
  "original",
  "snow",
  "cyber",
  "embers",
  "emerald",
  "cad",
  "eid-fitr",
  "eid-adha",
  "scanline", "pcb", "glass", "forge",
] as const;

type FlavorThemeId = (typeof ALLOWED_THEMES)[number];

interface FlavorThemeSyncProps {
  theme?: string;
  flavorTheme?: string;
  activeFlavor?: string;
}

export function FlavorThemeSync({
  theme,
  flavorTheme,
  activeFlavor,
}: FlavorThemeSyncProps) {
  useEffect(() => {
    const root = document.documentElement;
    const rawColor = theme ?? flavorTheme ?? "original";
    const safeColor: FlavorThemeId = ALLOWED_THEMES.includes(
      rawColor as FlavorThemeId
    )
      ? (rawColor as FlavorThemeId)
      : "original";

    // Colors ONLY (accent hex, borders, highlights)
    root.setAttribute("data-color-theme", safeColor);
    root.setAttribute("data-flavor-theme", safeColor);

    // Visual Effects & Artwork ONLY (backgrounds, lanterns, badges, scanlines)
    const resolvedFlavor = activeFlavor ?? safeColor;
    if (resolvedFlavor && resolvedFlavor !== "original" && resolvedFlavor !== "none") {
      root.setAttribute("data-flavor", resolvedFlavor);
    } else {
      root.removeAttribute("data-flavor");
    }

    return () => {
      root.removeAttribute("data-color-theme");
      root.removeAttribute("data-flavor");
      root.removeAttribute("data-flavor-theme");
    };
  }, [theme, flavorTheme, activeFlavor]);

  return null;
}

export default FlavorThemeSync;