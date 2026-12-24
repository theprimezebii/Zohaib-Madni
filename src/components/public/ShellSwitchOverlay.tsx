"use client";

import { useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { Loader2, ArrowLeftRight } from "lucide-react";

interface ShellSwitchButtonProps {
  targetHref: string;
  targetLabel: string;
  className?: string;
  children?: ReactNode;
}

export function ShellSwitchButton({
  targetHref,
  targetLabel,
  className = "",
  children,
}: ShellSwitchButtonProps) {
  const router = useRouter();
  const [switching, setSwitching] = useState(false);

  function handleSwitch() {
    if (switching) return;
    setSwitching(true);
    window.setTimeout(() => {
      router.push(targetHref);
    }, 420);
  }

  return (
    <>
      <button
        type="button"
        onClick={handleSwitch}
        className={
          className ||
          "inline-flex items-center gap-2 border border-cyan-500/50 bg-cyan-500/10 px-3 py-1.5 font-mono text-[11px] font-bold uppercase tracking-widest text-cyan-300 transition hover:bg-cyan-500 hover:text-slate-950"
        }
      >
        <ArrowLeftRight className="h-3.5 w-3.5" />
        {children || `Switch: ${targetLabel}`}
      </button>

      {switching && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-[#050911]/95 backdrop-blur-sm">
          <div className="w-full max-w-md border border-cyan-500/40 bg-[#0b1322] p-6 font-mono text-cyan-100 shadow-[0_0_40px_rgba(6,182,212,0.18)]">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-cyan-400">
              <Loader2 className="h-4 w-4 animate-spin" />
              Switching Interface Shell
            </div>
            <p className="mt-2 text-sm text-slate-200">
              Mounting <span className="font-bold text-white">{targetLabel}</span> on existing dataset...
            </p>
            <div className="mt-4 h-1.5 w-full overflow-hidden bg-slate-800">
              <div className="h-full w-2/3 animate-pulse bg-cyan-400" />
            </div>
          </div>
        </div>
      )}
    </>
  );
}