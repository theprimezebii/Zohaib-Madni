"use client";

import { useEffect, useState } from "react";

interface BlueprintVisualProps {
  title: string;
  category: string;
  imageUrl?: string;
  index?: number;
  kind?: "project" | "blog" | "cert";
  heightClass?: string;
}

function hashTitle(str: string): number {
  let h = 0;
  for (let i = 0; i < str.length; i++) {
    h = (h * 31 + str.charCodeAt(i)) >>> 0;
  }
  return h;
}

export function BlueprintVisual({
  title,
  category,
  imageUrl,
  index = 0,
  kind = "project",
  heightClass = "aspect-[16/10] sm:aspect-auto sm:h-60 lg:h-[260px]",
}: BlueprintVisualProps) {
  const prefix = kind === "blog" ? "ART" : kind === "cert" ? "CERT" : "MOD";
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [imageUrl]);

    const isPdf = /\.pdf(\?|$)/i.test(imageUrl || "");
  if (imageUrl && isPdf) {
    return (
      <div className={`relative ${heightClass} w-full overflow-hidden border-b border-slate-200 bg-[#0f172a]`}>
        <iframe
          src={`${imageUrl}#toolbar=0&navpanes=0&scrollbar=0&view=FitH`}
          title={title}
          className="h-full w-full border-0 bg-white"
        />
        <a
          href={imageUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="absolute bottom-2 right-2 bg-[var(--zolf-accent)] px-2.5 py-1 font-mono text-[10px] font-bold uppercase tracking-widest text-white shadow transition hover:bg-[#0f172a]"
        >
          Open PDF
        </a>
      </div>
    );
  }
  if (imageUrl && imageUrl.trim().length > 0 && !imgError) {
    return (
      <div
        className={`relative ${heightClass} w-full overflow-hidden border-b border-slate-200 bg-[#0f172a] ${
          "flex items-center justify-center p-2"
        }`}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={imageUrl}
          alt={title}
          onError={() => setImgError(true)}
          className={
            kind === "cert"
              ? "mx-auto max-h-full w-auto max-w-full object-contain transition duration-300 group-hover:scale-[1.02]"
              : "mx-auto max-h-full w-auto max-w-full object-contain transition duration-300 group-hover:scale-[1.02]"
          }
        />
        <span className="absolute right-2.5 top-2.5 bg-[#0f172a]/85 px-2 py-0.5 font-mono text-[9px] font-bold uppercase tracking-widest text-white">
          {prefix}-0{index + 1}
        </span>
      </div>
    );
  }

  const variant = (hashTitle(title) + index) % 4;
  const label = category.toUpperCase().slice(0, 14);
  const patternId = `bp-${kind}-${variant}-${index}`;

  return (
    <div className={`relative ${heightClass} w-full overflow-hidden border-b border-slate-200 bg-[#0f172a]`}>
      <svg viewBox="0 0 400 180" className="h-full w-full" aria-hidden="true">
        <defs>
          <pattern id={patternId} width="20" height="20" patternUnits="userSpaceOnUse">
            <path
              d="M 20 0 L 0 0 0 20"
              fill="none"
              stroke="rgba(148,163,184,0.14)"
              strokeWidth="0.7"
            />
          </pattern>
        </defs>
        <rect width="400" height="180" fill={`url(#${patternId})`} />

        {kind === "cert" ? (
          <g>
            <rect x="70" y="28" width="260" height="124" fill="#0b1120" stroke="#475569" strokeWidth="1.2" />
            <rect x="82" y="40" width="236" height="100" fill="none" stroke="rgba(148,163,184,0.28)" strokeWidth="1" strokeDasharray="4 4" />
            <circle cx="200" cy="84" r={22 + (variant % 2) * 4} fill="#0f172a" stroke="var(--zolf-accent)" strokeWidth="2" />
            <circle cx="200" cy="84" r="10" fill="none" stroke="#e2e8f0" strokeWidth="1.2" />
            <path d="M 192 84 L 198 90 L 209 77" fill="none" stroke="var(--zolf-accent)" strokeWidth="2.2" />
            <line x1="115" y1="122" x2="285" y2="122" stroke="#64748b" strokeWidth="1.5" />
            <line x1="145" y1="131" x2="255" y2="131" stroke="#334155" strokeWidth="1.5" />
          </g>
        ) : kind === "blog" ? (
          <g>
            <rect x="64" y="34" width="272" height="112" fill="#0b1120" stroke="#334155" strokeWidth="1.2" />
            <rect x="82" y="52" width="110" height="8" fill="var(--zolf-accent)" />
            <rect x="82" y="70" width="236" height="4" fill="#94a3b8" />
            <rect x="82" y="82" width="210" height="4" fill="#475569" />
            <rect x="82" y="94" width="224" height="4" fill="#475569" />
            <polyline
              points={
                variant % 2 === 0
                  ? "82,126 125,114 168,128 210,110 255,124 318,112"
                  : "82,120 120,128 160,112 200,126 245,110 318,122"
              }
              fill="none"
              stroke="var(--zolf-accent)"
              strokeWidth="1.8"
            />
          </g>
        ) : variant === 0 ? (
          <g>
            <line x1="80" y1="90" x2="180" y2="50" stroke="#475569" strokeWidth="1.5" />
            <line x1="80" y1="90" x2="180" y2="130" stroke="#475569" strokeWidth="1.5" />
            <line x1="180" y1="50" x2="290" y2="90" stroke="var(--zolf-accent)" strokeWidth="1.5" />
            <line x1="180" y1="130" x2="290" y2="90" stroke="#94a3b8" strokeWidth="1.2" strokeDasharray="4 3" />
            <circle cx="80" cy="90" r="14" fill="#1e293b" stroke="#cbd5e1" strokeWidth="1.5" />
            <circle cx="180" cy="50" r="11" fill="#1e293b" stroke="var(--zolf-accent)" strokeWidth="1.5" />
            <circle cx="180" cy="130" r="11" fill="#1e293b" stroke="#94a3b8" strokeWidth="1.5" />
            <circle cx="290" cy="90" r="18" fill="#0f172a" stroke="var(--zolf-accent)" strokeWidth="2" />
            <circle cx="290" cy="90" r="5" fill="var(--zolf-accent)" />
          </g>
        ) : variant === 1 ? (
          <g>
            <circle cx="200" cy="90" r="62" fill="none" stroke="rgba(148,163,184,0.28)" strokeWidth="1" />
            <circle cx="200" cy="90" r="42" fill="none" stroke="rgba(148,163,184,0.4)" strokeWidth="1" strokeDasharray="5 4" />
            <circle cx="200" cy="90" r="22" fill="none" stroke="var(--zolf-accent)" strokeWidth="1.5" />
            <line x1="120" y1="90" x2="280" y2="90" stroke="rgba(148,163,184,0.25)" strokeWidth="1" />
            <line x1="200" y1="18" x2="200" y2="162" stroke="rgba(148,163,184,0.25)" strokeWidth="1" />
            <path d="M 200 90 L 244 46" stroke="var(--zolf-accent)" strokeWidth="2" />
            <circle cx="244" cy="46" r="4" fill="var(--zolf-accent)" />
          </g>
        ) : variant === 2 ? (
          <g>
            <rect x="70" y="34" width="260" height="112" fill="#0b1120" stroke="#475569" strokeWidth="1.5" />
            <line x1="70" y1="54" x2="330" y2="54" stroke="#334155" strokeWidth="1" />
            <rect x="82" y="41" width="6" height="6" fill="var(--zolf-accent)" />
            <rect x="92" y="41" width="6" height="6" fill="#475569" />
            <rect x="86" y="70" width="90" height="5" fill="#94a3b8" />
            <rect x="86" y="84" width="160" height="5" fill="#334155" />
            <rect x="86" y="98" width="130" height="5" fill="#334155" />
            <rect x="86" y="116" width="64" height="16" fill="var(--zolf-accent)" />
            <rect x="260" y="70" width="54" height="62" fill="#1e293b" stroke="#475569" strokeWidth="1" />
          </g>
        ) : (
          <g>
            <rect x="65" y="118" width="270" height="22" fill="#1e293b" stroke="#64748b" strokeWidth="1.2" />
            <rect x="85" y="86" width="230" height="22" fill="#1e293b" stroke="#94a3b8" strokeWidth="1.2" />
            <rect x="105" y="54" width="190" height="22" fill="#0f172a" stroke="var(--zolf-accent)" strokeWidth="1.5" />
            <rect x="115" y="61" width="44" height="8" fill="var(--zolf-accent)" />
            <line x1="200" y1="32" x2="200" y2="54" stroke="var(--zolf-accent)" strokeWidth="1.5" />
            <circle cx="200" cy="30" r="3" fill="var(--zolf-accent)" />
          </g>
        )}
      </svg>

      <div className="absolute bottom-2.5 left-3 right-3 flex items-center justify-between font-mono text-[9px] font-bold uppercase tracking-widest">
        <span className="text-slate-400">
          {prefix} // 0{index + 1}
        </span>
        <span className="bg-[var(--zolf-accent)] px-1.5 py-0.5 text-white">{label}</span>
      </div>
    </div>
  );
}

