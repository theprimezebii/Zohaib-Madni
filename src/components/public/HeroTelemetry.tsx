"use client";

import { useEffect, useState } from "react";
import { Crosshair, Clock, Activity } from "lucide-react";

export function HeroTelemetry({ handle }: { handle: string }) {
  const [time, setTime] = useState("--:--:--");
  const [coords, setCoords] = useState({ x: 0, y: 0 });
  const [scrollPct, setScrollPct] = useState(0);

  useEffect(() => {
    const updateTime = () => {
      setTime(
        new Intl.DateTimeFormat("en-GB", {
          timeZone: "Asia/Karachi",
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
          hour12: false,
        }).format(new Date())
      );
    };
    const onMove = (e: MouseEvent) => {
      setCoords({ x: e.clientX, y: e.clientY });
    };
    const onScroll = () => {
      const total = document.documentElement.scrollHeight - window.innerHeight;
      const pct = total > 0 ? Math.round((window.scrollY / total) * 100) : 0;
      setScrollPct(Math.min(100, Math.max(0, pct)));
    };

    updateTime();
    const id = setInterval(updateTime, 1000);
    window.addEventListener("mousemove", onMove, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      clearInterval(id);
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  return (<div className="sticky top-[64px] z-30 flex flex-wrap items-center justify-between gap-4 border-y border-slate-300 dark:border-slate-600 bg-white dark:bg-[#0f172a]/95 px-4 py-2.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-200">
      <div className="flex items-center gap-3">
        <span className="bg-[var(--zolf-accent)] px-2 py-0.5 text-white">ID</span>
        <span className="text-[#0f172a] dark:text-slate-100">{handle}</span>
      </div>

      <div className="flex flex-wrap items-center gap-5 text-[10px] text-slate-500 dark:text-slate-400 sm:text-[11px]">
        <span className="hidden items-center gap-1.5 sm:inline-flex">
          <Crosshair className="h-3.5 w-3.5 text-[var(--zolf-accent)]" />
          X:{String(coords.x).padStart(4, "0")} Y:{String(coords.y).padStart(4, "0")}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <Activity className="h-3.5 w-3.5 text-[var(--zolf-accent)]" />
          SCR:{String(scrollPct).padStart(3, "0")}%
        </span>
        <span className="inline-flex items-center gap-1.5 tabular-nums text-[#0f172a] dark:text-slate-100">
          <Clock className="h-3.5 w-3.5 text-[var(--zolf-accent)]" />
          RWP / {time} PKT
        </span>
      </div>
    </div>
  );
}
