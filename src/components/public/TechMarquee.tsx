"use client";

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

export function TechMarquee() {
  const repeated = [...ITEMS, ...ITEMS];

  return (
    <div className="relative overflow-hidden border-y border-[#0f172a] bg-[#0f172a] py-4 text-white">
      <div className="animate-marquee items-center gap-12">
        {repeated.map(({ label, slug, short }, i) => (
          <div
            key={`${label}-${i}`}
            aria-hidden={i >= ITEMS.length ? true : undefined} className="group flex items-center gap-3 font-mono text-xs font-bold tracking-[0.18em] transition hover:text-[#ff4d00]"
          >
            <span className="flex h-8 w-8 shrink-0 items-center justify-center border border-slate-700 bg-slate-800/80 transition group-hover:border-[#ff4d00] group-hover:bg-[#ff4d00]">
              {slug ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={`https://cdn.simpleicons.org/${slug}/ff4d00`}
                  alt={`${label} logo`}
                  className="h-5 w-5 object-contain transition group-hover:brightness-0 group-hover:invert"
                />
              ) : (
                <span className="font-mono text-[11px] font-black text-[#ff4d00] transition group-hover:text-white">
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