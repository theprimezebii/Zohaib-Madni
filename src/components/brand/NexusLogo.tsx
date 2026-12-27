import React from "react";

interface NexusLogoProps {
  showWordmark?: boolean;
  size?: "sm" | "md" | "lg";
  className?: string;
}

const SIZE_MAP = {
  sm: { box: "h-7 w-7", text: "text-xs", sub: "text-[9px]" },
  md: { box: "h-9 w-9", text: "text-sm", sub: "text-[10px]" },
  lg: { box: "h-11 w-11", text: "text-base", sub: "text-[11px]" },
};

export function NexusLogo({
  showWordmark = true,
  size = "md",
  className = "",
}: NexusLogoProps) {
  const s = SIZE_MAP[size];

  return (
    <span className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      <span
        className={`relative inline-flex ${s.box} shrink-0 items-center justify-center border-2 border-[#0f172a] bg-[#0f172a] text-white shadow-[2px_2px_0_var(--zolf-accent)] dark:border-slate-700`}
        aria-hidden="true"
      >
        <svg viewBox="0 0 32 32" className="h-5 w-5" fill="none">
          <path
            d="M7 8H25L10 24H25"
            stroke="#ffffff"
            strokeWidth="3.2"
            strokeLinecap="square"
          />
          <circle cx="25" cy="8" r="2.3" fill="var(--zolf-accent)" />
        </svg>
      </span>

      {showWordmark && (
        <span className="flex flex-col leading-none">
          <span
            className={`font-mono font-black uppercase tracking-[0.16em] text-[#0f172a] dark:text-white ${s.text}`}
          >
            ZOLF <span className="text-[var(--zolf-accent)]">//</span> NEXUS
          </span>
          <span
            className={`mt-0.5 font-mono uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400 ${s.sub}`}
          >
            SYS.SPEC
          </span>
        </span>
      )}
    </span>
  );
}

