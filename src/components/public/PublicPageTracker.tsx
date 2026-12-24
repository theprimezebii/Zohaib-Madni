"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

export function PublicPageTracker() {
  const pathname = usePathname();

  useEffect(() => {
    if (!pathname || pathname.startsWith("/admin")) return;
    const controller = new AbortController();

    fetch("/api/analytics/track", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ scope: "PAGE_VIEW", targetKey: pathname, path: pathname }),
      signal: controller.signal,
      keepalive: true,
    }).catch(() => {});

    const blogMatch = pathname.match(/^\/blog\/([^/]+)\/?$/i);
    if (blogMatch?.[1]) {
      fetch("/api/analytics/track", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          scope: "BLOG_READ",
          targetKey: decodeURIComponent(blogMatch[1]).toLowerCase(),
          path: pathname,
        }),
        signal: controller.signal,
        keepalive: true,
      }).catch(() => {});
    }

    return () => controller.abort();
  }, [pathname]);

  return null;
}