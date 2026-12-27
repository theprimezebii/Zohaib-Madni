"use client";

import { useEffect } from "react";

const ALLOWED_THEMES = new Set([
  "snow",
  "cyber",
  "embers",
  "emerald",
  "cad",
  "eid-fitr",
  "eid-adha",
]);

export function FlavorThemeSync({ theme = "original" }: { theme?: string }) {
  useEffect(() => {
    const root = document.documentElement;
    if (ALLOWED_THEMES.has(theme)) {
      root.setAttribute("data-flavor-theme", theme);
    } else {
      root.removeAttribute("data-flavor-theme");
    }
    return () => root.removeAttribute("data-flavor-theme");
  }, [theme]);

  return null;
}