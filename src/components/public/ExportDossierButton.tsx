"use client";

import { Printer } from "lucide-react";

export function ExportDossierButton() {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="print:hidden inline-flex items-center gap-2 border-2 border-[#0f172a] bg-white px-4 py-2 font-mono text-[11px] font-bold uppercase tracking-widest text-[#0f172a] transition hover:bg-[#0f172a] hover:text-white"
    >
      <Printer className="h-3.5 w-3.5 text-[var(--zolf-accent)]" />
      Export PDF Dossier
    </button>
  );
}
