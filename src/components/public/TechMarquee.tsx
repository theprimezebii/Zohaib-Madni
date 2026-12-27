"use client";

import { useEffect, useState } from "react";

interface MarqueeItem {
  label: string;
  slug?: string;
  short?: string;
}

const ITEMS: MarqueeItem[] = [
  { label: "PYTHON", slug: "python" },
  { label: "NEXT.JS", slug: "nextdotjs" },
  { label: "TYPESCRIPT", slug: "typescript" },
  { label: "REACT", slug: "react" },
  { label: "MONGODB", slug: "mongodb" },
  { label: "KALI LINUX", slug: "kalilinux" },
  { label: "WIRESHARK", slug: "wireshark" },
  { label: "TAILSCALE", slug: "tailscale" },
  { label: "NMAP", short: "NM" },
  { label: "BURP SUITE", short: "BS" },
  { label: "CHROMADB", short: "CH" },
  { label: "MITRE ATT&CK", short: "MA" },
];

function normalizeHexColor(raw: string): string {
  const val = raw.trim().replace(/^#/, "");
  if (/^[0-9a-fA-F]{6}$/.test(val)) return val.toLowerCase();
  if (/^[0-9a-fA-F]{3}$/.test(val)) {
    return val
      .split("")
      .map((ch) => ch + ch)
      .join("")
      .toLowerCase();
  }
  return "ff4d00";
}

export function TechMarquee() {
  const [iconHex, setIconHex] = useState("ff4d00");
  const repeated = [...ITEMS, ...ITEMS];

  useEffect(() => {
    const syncAccent = () => {
      const computed = getComputedStyle(document.documentElement)
        .getPropertyValue("--zolf-accent");
      setIconHex(normalizeHexColor(computed));
    };

    syncAccent();
    const observer = new MutationObserver(syncAccent);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class", "data-flavor-theme"],
    });

    return () => observer.disconnect();
  }, []);

  return (
    <div className="relative overflow-hidden border-y border-[#0f172a] bg-[#0f172a] py-4 text-white">
      <div className="animate-marquee items-center gap-12">
        {repeated.map(({ label, slug, short }, i) => (
          <div
            key={`${label}-${i}`}
            aria-hidden={i >= ITEMS.length ? true : undefined} className="group flex items-center gap-3 font-mono text-xs font-bold tracking-[0.18em] transition hover:text-[var(--zolf-accent)]"
          >
            <span className="flex h-8 w-8 shrink-0 items-center justify-center border border-slate-700 bg-slate-800/80 transition group-hover:border-[var(--zolf-accent)] group-hover:bg-[var(--zolf-accent)]">
              {slug ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={`https://cdn.simpleicons.org/${slug}/${iconHex}`}
                  alt={`${label} logo`}
                  className="h-5 w-5 object-contain transition group-hover:brightness-0 group-hover:invert"
                />
              ) : (
                <span className="font-mono text-[11px] font-black text-[var(--zolf-accent)] transition group-hover:text-white">
                  {short}
                </span>
              )}
            </span>
            <span className="whitespace-nowrap">{label}</span>
            <span className="ml-6 h-1.5 w-1.5 bg-slate-700" aria-hidden="true" />
          </div>
        ))}
      </div>
    </div>
  );
}
