"use client";

import Link from "next/link";
import { type ReactNode } from "react";
import { ArrowLeft } from "lucide-react";
import { ScrambleText } from "@/components/public/ScrambleText";
import { HeroSpotlight } from "@/components/public/HeroSpotlight";

export interface PageHeroStat {
  label: string;
  value: string;
  accent?: boolean;
}

export interface PageHeroProps {
  eyebrow: string;
  statusText?: string;
  title: string;
  subtitle?: string;
  description: string;
  aside?: ReactNode;
  stats?: PageHeroStat[];
}

export function PageHero({
  eyebrow,
  title,
  description,
}: PageHeroProps) {
  return (
    <div className="space-y-4">
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-widest text-slate-500 transition hover:text-[var(--zolf-accent)] dark:text-slate-400 dark:hover:text-[var(--zolf-accent)]"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to Overview
      </Link>

      <div className="eid-hero-shell relative"><HeroSpotlight>
        <div className="space-y-3">
          <div className="inline-flex items-center border border-[var(--zolf-accent)]/40 bg-[var(--zolf-accent)]/10 px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[var(--zolf-accent)]">
            {eyebrow}
          </div>

          <h1 className="text-3xl font-black uppercase tracking-tight text-[#0f172a] sm:text-4xl dark:text-white">
            <ScrambleText text={title} />
          </h1>

          <p className="max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-300">
            {description}
          </p>
        </div>
      </HeroSpotlight></div>
    </div>
  );
}

export interface PageDispatchProps {
  primaryLabel: string;
  primaryHref: string;
  secondaryLabel?: string;
  secondaryHref?: string;
  eyebrow?: string;
  heading?: string;
  title?: string;
}

export function PageDispatch(_props: PageDispatchProps) {
  return null;
}
