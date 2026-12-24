"use client";

import { useState } from "react";
import { ImageOff } from "lucide-react";

interface SafeImageProps {
  src?: string | null;
  alt: string;
  className?: string;
  fallbackLabel?: string;
}

export function SafeImage({
  src,
  alt,
  className = "h-48 w-full object-cover",
  fallbackLabel = "NO IMAGE",
}: SafeImageProps) {
  const [failed, setFailed] = useState(false);
  const cleanSrc = (src || "").trim();

  if (!cleanSrc || failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center gap-2 border border-dashed border-slate-300 bg-slate-100 text-slate-400 dark:border-slate-700 dark:bg-[#0b1120] dark:text-slate-500 ${className}`}
        role="img"
        aria-label={alt}
      >
        <ImageOff className="h-6 w-6 opacity-60" />
        <span className="font-mono text-[10px] font-bold uppercase tracking-widest">
          {fallbackLabel}
        </span>
      </div>
    );
  }

  return (
    <img
      src={cleanSrc}
      alt={alt}
      onError={() => setFailed(true)}
      className={className}
    />
  );
}