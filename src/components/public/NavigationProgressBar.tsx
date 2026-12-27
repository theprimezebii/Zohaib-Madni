"use client";

import { useEffect, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";

export function NavigationProgressBar() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [loading, setLoading] = useState(false);

  // Stop bar when the route finishes changing
  useEffect(() => {
    setLoading(false);
  }, [pathname, searchParams]);

  // Start bar immediately when any internal link is clicked
  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      const target = (e.target as HTMLElement | null)?.closest("a");
      if (!target) return;
      const href = target.getAttribute("href");
      if (
        !href ||
        href.startsWith("#") ||
        href.startsWith("http") ||
        href.startsWith("mailto:") ||
        target.target === "_blank"
      ) {
        return;
      }
      if (href !== pathname) {
        setLoading(true);
      }
    };

    document.addEventListener("click", handleClick);
    return () => document.removeEventListener("click", handleClick);
  }, [pathname]);

  if (!loading) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 top-0 z-[9999] h-[3px] overflow-hidden bg-transparent"
    >
      <div className="h-full w-full origin-left animate-[navload_1.2s_ease-in-out_infinite] bg-[var(--zolf-accent)] shadow-[0_0_10px_var(--zolf-accent)]" />
      <style jsx>{`
        @keyframes navload {
          0% {
            transform: scaleX(0.08);
            opacity: 1;
          }
          50% {
            transform: scaleX(0.65);
            opacity: 1;
          }
          100% {
            transform: scaleX(0.95);
            opacity: 0.7;
          }
        }
      `}</style>
    </div>
  );
}

