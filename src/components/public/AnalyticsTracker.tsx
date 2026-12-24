"use client";

import { useEffect } from "react";

export function AnalyticsTracker({
  scope,
  targetKey,
  path,
}: {
  scope: "SITE_VISIT" | "BLOG_READ";
  targetKey?: string;
  path: string;
}) {
  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/analytics/track", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ scope, targetKey, path }),
      signal: controller.signal,
      keepalive: true,
    }).catch(() => {});
    return () => controller.abort();
  }, [scope, targetKey, path]);

  return null;
}