"use client";

import { Radio, ShieldCheck, Server, GraduationCap } from "lucide-react";

const ITEMS = [
  { label: "HTB RANK", value: "#345 // 17.3K PTS", Icon: ShieldCheck },
  { label: "THM LABS", value: "ACTIVE DAILY OPS", Icon: Radio },
  { label: "HOME LAB", value: "VMWARE Â· KALI Â· UBUNTU", Icon: Server },
  { label: "DEGREE", value: "BSSE Â· PMAS-AAUR (3.51)", Icon: GraduationCap },
];

export function LiveOpsBar() {
  return (
    <div className="grid gap-3 border border-slate-300 bg-white p-3 sm:grid-cols-2 lg:grid-cols-4">
      {ITEMS.map(({ label, value, Icon }) => (
        <div
          key={label}
          className="flex items-center gap-3 border-l-2 border-[var(--zolf-accent)] bg-slate-50 px-3 py-2"
        >
          <Icon className="h-4 w-4 shrink-0 text-[#0f172a]" />
          <div className="min-w-0">
            <p className="font-mono text-[9px] font-bold uppercase tracking-widest text-slate-500">
              {label}
            </p>
            <p className="truncate font-mono text-[11px] font-bold text-[#0f172a]">
              {value}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
}
