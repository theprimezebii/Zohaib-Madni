"use client";

import { useEffect, useState } from "react";
import { FileText } from "lucide-react";

interface BlueprintVisualProps {
  title: string;
  category: string;
  imageUrl?: string;
  index?: number;
  kind?: "project" | "blog" | "cert";
  heightClass?: string;
}

export function BlueprintVisual({
  title,
  category,
  imageUrl,
  index = 0,
  kind = "project",
  heightClass = "aspect-[16/10] sm:aspect-auto sm:h-60 lg:h-[260px]",
}: BlueprintVisualProps) {
  const num = String(index + 1).padStart(2, "0");
  const tag = (category || kind).toUpperCase().slice(0, 26);
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [imageUrl]);

  const isPdf = /\.pdf(\?|$)/i.test(imageUrl || "");

  if (imageUrl && imageUrl.trim().length > 0 && !imageUrl.includes("/api/og") && !isPdf && !imgError) {
    return (
      <div className={`relative flex ${heightClass} w-full items-center justify-center overflow-hidden bg-[#050505]`}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={imageUrl}
          alt={title}
          loading="lazy"
          decoding="async"
          onError={() => setImgError(true)}
          className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
        />
      </div>
    );
  }

  return (
    <div
      className={`relative flex ${heightClass} w-full flex-col items-center justify-center overflow-hidden border-b border-slate-800 bg-[#050505] px-6 text-center`}
      style={{
        backgroundImage:
          "radial-gradient(circle at 50% 0%, color-mix(in srgb, var(--zolf-accent) 18%, transparent), transparent 65%)",
      }}
    >
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-[var(--zolf-accent)]" />

      <span className="pointer-events-none absolute right-3.5 top-3 font-mono text-[10px] font-semibold tracking-widest text-slate-500">
        {num}
      </span>

      <div className="flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.24em] text-[var(--zolf-accent)]">
        {isPdf && <FileText className="h-3.5 w-3.5" />}
        <span>{tag}</span>
      </div>

      <div className="my-3 h-px w-12 bg-slate-700" />

      <p className="line-clamp-3 max-w-[92%] text-lg font-extrabold leading-snug tracking-tight text-white sm:text-xl">
        {title}
      </p>

      {isPdf && imageUrl && (
        <a
          href={imageUrl}
          target="_blank"
          rel="noopener noreferrer"
          onClick={(e) => e.stopPropagation()}
          className="mt-4 bg-[var(--zolf-accent)] px-3.5 py-1.5 font-mono text-[10px] font-bold uppercase tracking-widest text-[#05080f] transition hover:bg-white"
        >
          Open PDF
        </a>
      )}
    </div>
  );
}