"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Snowflake, Save, Sparkles, Terminal, Flame, Shield } from "lucide-react";
import { useAdminUI } from "@/components/admin/AdminUIProvider";

interface SnowConfigState {
  enabled: boolean;
  count: number;
  speed: number;
  caps: boolean;
}

interface EmbersConfigState {
  enabled: boolean;
  count: number;
  speed: number;
}

interface CyberConfigState {
  enabled: boolean;
  count: number;
  speed: number;
}

const DEFAULT_SNOW: SnowConfigState = {
  enabled: true,
  count: 55,
  speed: 1,
  caps: true,
};

const DEFAULT_EMBERS: EmbersConfigState = {
  enabled: false,
  count: 42,
  speed: 1,
};

const DEFAULT_CYBER: CyberConfigState = {
  enabled: false,
  count: 32,
  speed: 1,
};

export default function AdminFlavorsPage() {
  const { toast } = useAdminUI();
  const [snow, setSnow] = useState<SnowConfigState>(DEFAULT_SNOW);
  const [cyber, setCyber] = useState<CyberConfigState>(DEFAULT_CYBER);
  const [embers, setEmbers] = useState<EmbersConfigState>(DEFAULT_EMBERS);
  const [flavorTheme, setFlavorTheme] = useState<"original" | "snow" | "cyber" | "embers" | "emerald" | "cad" | "eid-fitr" | "eid-adha">("original");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch("/api/profile", { cache: "no-store" });
        if (res.ok) {
          const data = await res.json();
          if (data?.snowConfig) {
            setSnow({
              enabled: Boolean(data.snowConfig.enabled),
              count: Number(data.snowConfig.count ?? 55),
              speed: Number(data.snowConfig.speed ?? 1),
              caps: Boolean(data.snowConfig.caps),
            });
          }
          if (data?.embersConfig) {
            setEmbers({
              enabled: Boolean(data.embersConfig.enabled),
              count: Number(data.embersConfig.count ?? 42),
              speed: Number(data.embersConfig.speed ?? 1),
            });
          }
          if (["original", "snow", "cyber", "embers", "emerald", "cad", "eid-fitr", "eid-adha"].includes(data?.flavorTheme)) {
            setFlavorTheme(data.flavorTheme);
          }
          if (data?.cyberConfig) {
            setCyber({
              enabled: Boolean(data.cyberConfig.enabled),
              count: Number(data.cyberConfig.count ?? 32),
              speed: Number(data.cyberConfig.speed ?? 1),
            });
          }
        }
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ snowConfig: snow, cyberConfig: cyber, embersConfig: embers, flavorTheme }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        toast(err?.error || "Failed to save flavor settings.", "error");
        return;
      }
      toast("Seasonal flavor settings saved.", "success");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="font-mono text-xs font-bold uppercase tracking-widest text-[#ff4d00]">
          CMS // Seasonal Flavors
        </p>
        <h1 className="mt-1 text-2xl font-black uppercase tracking-tight text-[#0f172a] dark:text-white">
          Site Flavors &amp; Effects
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Uniform flavor cards with permanent visual themes. Toggle and tune any active effect without touching code.
        </p>
      </div>

      {loading ? (
        <div className="border-2 border-[#0f172a] bg-white p-6 font-mono text-xs text-slate-500 dark:border-slate-700 dark:bg-[#111827]">
          Loading flavor configuration...
        </div>
      ) : (
        <form onSubmit={handleSave} className="space-y-6">
          {/* Site Color Theme Selector */}
          <div className="border-2 border-[#0f172a] bg-white p-5 dark:border-slate-700 dark:bg-[#111827]">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="font-mono text-xs font-black uppercase tracking-widest text-[#0f172a] dark:text-white">
                  Site Color Theme
                </h2>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  Keep your original orange accent or adopt the active flavor&apos;s color palette across the public site.
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setFlavorTheme("original")}
                  className={`border-2 px-3.5 py-2 font-mono text-[11px] font-bold uppercase transition ${
                    flavorTheme === "original"
                      ? "border-[#ff4d00] bg-[#ff4d00] text-white"
                      : "border-slate-300 bg-slate-50 text-slate-700 hover:border-[#ff4d00] dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200"
                  }`}
                >
                  Original (#ff4d00)
                </button>
                <button
                  type="button"
                  onClick={() => setFlavorTheme("snow")}
                  className={`border-2 px-3.5 py-2 font-mono text-[11px] font-bold uppercase transition ${
                    flavorTheme === "snow"
                      ? "border-sky-600 bg-sky-600 text-white dark:border-sky-300 dark:bg-sky-300 dark:text-slate-950"
                      : "border-sky-300 bg-sky-50 text-sky-800 hover:border-sky-500 dark:border-sky-700 dark:bg-sky-950/60 dark:text-sky-200"
                  }`}
                >
                  Adopt Snow
                </button>
                <button
                  type="button"
                  onClick={() => setFlavorTheme("cyber")}
                  className={`border-2 px-3.5 py-2 font-mono text-[11px] font-bold uppercase transition ${
                    flavorTheme === "cyber"
                      ? "border-emerald-600 bg-emerald-600 text-white dark:border-[#00FF66] dark:bg-[#00FF66] dark:text-slate-950"
                      : "border-emerald-300 bg-emerald-50 text-emerald-800 hover:border-emerald-500 dark:border-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-200"
                  }`}
                >
                  Adopt Cyber
                </button>
                <button
                  type="button"
                  onClick={() => setFlavorTheme("embers")}
                  className={`border-2 px-3.5 py-2 font-mono text-[11px] font-bold uppercase transition ${
                    flavorTheme === "embers"
                      ? "border-amber-600 bg-amber-600 text-white dark:border-amber-400 dark:bg-amber-400 dark:text-slate-950"
                      : "border-amber-300 bg-amber-50 text-amber-800 hover:border-amber-500 dark:border-amber-700 dark:bg-amber-950/60 dark:text-amber-200"
                  }`}
                >
                  Adopt Embers
                </button>
                <button
                  type="button"
                  onClick={() => setFlavorTheme("emerald")}
                  className={`border-2 px-3.5 py-2 font-mono text-[11px] font-bold uppercase transition ${
                    flavorTheme === "emerald"
                      ? "border-emerald-700 bg-emerald-700 text-white dark:border-emerald-400 dark:bg-emerald-500 dark:text-slate-950"
                      : "border-emerald-300 bg-emerald-50 text-emerald-800 hover:border-emerald-600 dark:border-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-200"
                  }`}
                >
                  Adopt Emerald
                </button>
                <button
                  type="button"
                  onClick={() => setFlavorTheme("cad")}
                  className={`border-2 px-3 py-1.5 font-mono text-[10px] font-bold uppercase tracking-widest transition ${
                    flavorTheme === "cad"
                      ? "border-sky-600 bg-sky-600 text-white dark:border-[#00D4FF] dark:bg-[#00D4FF] dark:text-slate-950"
                      : "border-sky-300 bg-sky-50 text-sky-800 hover:border-sky-500 dark:border-cyan-700 dark:bg-cyan-950/60 dark:text-cyan-200"
                  }`}
                >
                  Adopt CAD
                </button>
                <button
                  type="button"
                  onClick={() => setFlavorTheme("eid-fitr")}
                  className={`border-2 px-3 py-1.5 font-mono text-[10px] font-bold uppercase tracking-widest transition ${
                    flavorTheme === "eid-fitr"
                      ? "border-emerald-700 bg-emerald-700 text-amber-200 dark:border-[#D4AF37] dark:bg-[#D4AF37] dark:text-[#062118]"
                      : "border-emerald-300 bg-emerald-50 text-emerald-900 hover:border-amber-500 dark:border-amber-700 dark:bg-emerald-950/60 dark:text-amber-200"
                  }`}
                >
                  Meethi Eid (Choti)
                </button>
                <button
                  type="button"
                  onClick={() => setFlavorTheme("eid-adha")}
                  className={`border-2 px-3 py-1.5 font-mono text-[10px] font-bold uppercase tracking-widest transition ${
                    flavorTheme === "eid-adha"
                      ? "border-amber-700 bg-amber-700 text-white dark:border-amber-400 dark:bg-amber-500 dark:text-[#1a0d04]"
                      : "border-amber-300 bg-amber-50 text-amber-900 hover:border-amber-600 dark:border-amber-700 dark:bg-amber-950/60 dark:text-amber-200"
                  }`}
                >
                  Bakra Eid (Bari)
                </button>
              </div>
            </div>
          </div>
          <div className="grid gap-6 lg:grid-cols-2">
            {/* 1. Winter / Snow Card */}
            <div className="relative flex flex-col justify-between border-2 border-sky-400/80 bg-gradient-to-br from-sky-100/90 via-white to-blue-100/80 p-6 shadow-[6px_6px_0_rgba(56,189,248,0.3)] dark:border-sky-400/50 dark:from-[#081526] dark:via-[#0d2038] dark:to-[#071321] dark:shadow-[6px_6px_0_rgba(56,189,248,0.2)]">
              <div
                aria-hidden="true"
                className="zolf-snow-card-bg pointer-events-none absolute inset-0 overflow-hidden opacity-85"
              />
              <div className="relative z-10 flex h-full flex-col">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-sky-200/80 pb-4 dark:border-sky-900/60">
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center border-2 border-sky-400 bg-sky-500/10 text-sky-600 dark:border-sky-400/60 dark:bg-sky-400/15 dark:text-sky-300">
                      <Snowflake className="h-5 w-5" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h2 className="text-base font-black uppercase tracking-tight text-slate-900 dark:text-white">
                          Winter / Snow
                        </h2>
                        <span className="border border-sky-400/60 bg-sky-500/10 px-2 py-0.5 font-mono text-[9px] font-bold uppercase tracking-widest text-sky-700 dark:text-sky-300">
                          {snow.enabled ? "ACTIVE" : "OFF"}
                        </span>
                      </div>
                      <p className="font-mono text-[10px] uppercase tracking-wider text-sky-700/80 dark:text-sky-300/70">
                        Canvas Flakes + Selective Snow Caps
                      </p>
                    </div>
                  </div>

                  <label className="inline-flex cursor-pointer items-center gap-2 border border-sky-300 bg-white/80 px-3 py-1.5 font-mono text-[11px] font-bold uppercase text-slate-900 dark:border-sky-700 dark:bg-sky-950/60 dark:text-sky-100">
                    <input
                      type="checkbox"
                      checked={snow.enabled}
                      onChange={(e) => setSnow((prev) => ({ ...prev, enabled: e.target.checked }))}
                      className="h-4 w-4 accent-sky-500"
                    />
                    {snow.enabled ? "On" : "Off"}
                  </label>
                </div>

                <div className="mt-5 grid gap-4 sm:grid-cols-2">
                  <div>
                    <div className="mb-1.5 flex items-center justify-between">
                      <label className="font-mono text-[10px] font-bold uppercase tracking-widest text-sky-800 dark:text-sky-200/80">
                        Intensity
                      </label>
                      <span className="font-mono text-xs font-bold text-sky-600 dark:text-sky-300">
                        {snow.count}
                      </span>
                    </div>
                    <input
                      type="range"
                      min={10}
                      max={140}
                      step={5}
                      value={snow.count}
                      onChange={(e) => setSnow((prev) => ({ ...prev, count: Number(e.target.value) }))}
                      className="w-full accent-sky-500"
                    />
                  </div>

                  <div>
                    <div className="mb-1.5 flex items-center justify-between">
                      <label className="font-mono text-[10px] font-bold uppercase tracking-widest text-sky-800 dark:text-sky-200/80">
                        Fall Speed
                      </label>
                      <span className="font-mono text-xs font-bold text-sky-600 dark:text-sky-300">
                        {snow.speed.toFixed(1)}x
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0.3}
                      max={2.5}
                      step={0.1}
                      value={snow.speed}
                      onChange={(e) => setSnow((prev) => ({ ...prev, speed: Number(e.target.value) }))}
                      className="w-full accent-sky-500"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="flex cursor-pointer items-center gap-3 border border-sky-200 bg-white/70 px-3.5 py-2.5 dark:border-sky-900/60 dark:bg-[#08101e]">
                      <input
                        type="checkbox"
                        checked={snow.caps}
                        onChange={(e) => setSnow((prev) => ({ ...prev, caps: e.target.checked }))}
                        className="h-4 w-4 accent-sky-500"
                      />
                      <span className="flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase text-slate-900 dark:text-white">
                        <Sparkles className="h-3.5 w-3.5 text-sky-500" />
                        Selective Snow Caps
                      </span>
                    </label>
                  </div>
                </div>
              </div>
            </div>

            {/* 2. Cyber Rain Card (Identical Structure & Controls) */}
            <div className="relative flex flex-col justify-between border-2 border-emerald-500/80 bg-gradient-to-br from-emerald-50 via-white to-cyan-50/70 p-6 shadow-[6px_6px_0_rgba(16,185,129,0.28)] dark:border-[#00FF66]/50 dark:from-[#061811] dark:via-[#081f16] dark:to-[#051318] dark:shadow-[6px_6px_0_rgba(0,255,102,0.18)]">
              <div
                aria-hidden="true"
                className="zolf-cyber-card-bg pointer-events-none absolute inset-0 overflow-hidden opacity-85"
              />
              <div className="relative z-10 flex h-full flex-col">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-emerald-200/80 pb-4 dark:border-emerald-900/60">
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center border-2 border-emerald-500 bg-emerald-500/10 text-emerald-600 dark:border-[#00FF66]/60 dark:bg-[#00FF66]/10 dark:text-[#00FF66]">
                      <Terminal className="h-5 w-5" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h2 className="text-base font-black uppercase tracking-tight text-slate-900 dark:text-white">
                          Cyber Rain
                        </h2>
                        <span className="border border-emerald-500/60 bg-emerald-500/10 px-2 py-0.5 font-mono text-[9px] font-bold uppercase tracking-widest text-emerald-700 dark:text-[#00FF66]">
                          {cyber.enabled ? "ACTIVE" : "OFF"}
                        </span>
                      </div>
                      <p className="font-mono text-[10px] uppercase tracking-wider text-emerald-700/80 dark:text-[#00D4FF]/80">
                        Neon Hex Streaks + Terminal Drop
                      </p>
                    </div>
                  </div>

                  <label className="inline-flex cursor-pointer items-center gap-2 border border-emerald-300 bg-white/80 px-3 py-1.5 font-mono text-[11px] font-bold uppercase text-slate-900 dark:border-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-100">
                    <input
                      type="checkbox"
                      checked={cyber.enabled}
                      onChange={(e) => setCyber((prev) => ({ ...prev, enabled: e.target.checked }))}
                      className="h-4 w-4 accent-emerald-500"
                    />
                    {cyber.enabled ? "On" : "Off"}
                  </label>
                </div>

                <div className="mt-5 grid gap-4 sm:grid-cols-2">
                  <div>
                    <div className="mb-1.5 flex items-center justify-between">
                      <label className="font-mono text-[10px] font-bold uppercase tracking-widest text-emerald-800 dark:text-[#00D4FF]">
                        Intensity
                      </label>
                      <span className="font-mono text-xs font-bold text-emerald-600 dark:text-[#00FF66]">
                        {cyber.count}
                      </span>
                    </div>
                    <input
                      type="range"
                      min={8}
                      max={90}
                      step={4}
                      value={cyber.count}
                      onChange={(e) => setCyber((prev) => ({ ...prev, count: Number(e.target.value) }))}
                      className="w-full accent-emerald-500"
                    />
                  </div>

                  <div>
                    <div className="mb-1.5 flex items-center justify-between">
                      <label className="font-mono text-[10px] font-bold uppercase tracking-widest text-emerald-800 dark:text-[#00D4FF]">
                        Fall Speed
                      </label>
                      <span className="font-mono text-xs font-bold text-emerald-600 dark:text-[#00FF66]">
                        {cyber.speed.toFixed(1)}x
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0.4}
                      max={2.2}
                      step={0.1}
                      value={cyber.speed}
                      onChange={(e) => setCyber((prev) => ({ ...prev, speed: Number(e.target.value) }))}
                      className="w-full accent-emerald-500"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <div className="border border-emerald-200 bg-white/70 px-3.5 py-2.5 font-mono text-[11px] uppercase text-emerald-700 dark:border-emerald-900/60 dark:bg-[#05110d] dark:text-[#00FF66]/80">
                      Best for CTF write-up drops &amp; late-night labs.
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* 3. Embers / Launch Card (Identical Structure & Controls) */}
            <div className="relative flex flex-col justify-between border-2 border-amber-500/80 bg-gradient-to-br from-amber-50 via-white to-orange-50/70 p-6 shadow-[6px_6px_0_rgba(245,158,11,0.28)] dark:border-amber-400/50 dark:from-[#1c100a] dark:via-[#22130c] dark:to-[#180d08] dark:shadow-[6px_6px_0_rgba(251,146,60,0.2)]">
              <div
                aria-hidden="true"
                className="zolf-embers-card-bg pointer-events-none absolute inset-0 overflow-hidden opacity-85"
              />
              <div className="relative z-10 flex h-full flex-col">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-amber-200/80 pb-4 dark:border-orange-900/60">
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center border-2 border-amber-500 bg-amber-500/10 text-amber-600 dark:border-amber-400/60 dark:bg-amber-400/15 dark:text-amber-300">
                      <Flame className="h-5 w-5" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h2 className="text-base font-black uppercase tracking-tight text-slate-900 dark:text-white">
                          Embers / Launch
                        </h2>
                        <span className="border border-amber-500/60 bg-amber-500/10 px-2 py-0.5 font-mono text-[9px] font-bold uppercase tracking-widest text-amber-700 dark:text-amber-300">
                          {embers.enabled ? "ACTIVE" : "OFF"}
                        </span>
                      </div>
                      <p className="font-mono text-[10px] uppercase tracking-wider text-amber-700/80 dark:text-amber-300/75">
                        Rising Sparks + Heat Trails
                      </p>
                    </div>
                  </div>

                  <label className="inline-flex cursor-pointer items-center gap-2 border border-amber-300 bg-white/80 px-3 py-1.5 font-mono text-[11px] font-bold uppercase text-slate-900 dark:border-amber-700 dark:bg-amber-950/60 dark:text-amber-100">
                    <input
                      type="checkbox"
                      checked={embers.enabled}
                      onChange={(e) => setEmbers((prev) => ({ ...prev, enabled: e.target.checked }))}
                      className="h-4 w-4 accent-amber-500"
                    />
                    {embers.enabled ? "On" : "Off"}
                  </label>
                </div>

                <div className="mt-5 grid gap-4 sm:grid-cols-2">
                  <div>
                    <div className="mb-1.5 flex items-center justify-between">
                      <label className="font-mono text-[10px] font-bold uppercase tracking-widest text-amber-800 dark:text-amber-200/80">
                        Intensity
                      </label>
                      <span className="font-mono text-xs font-bold text-amber-600 dark:text-amber-300">
                        {embers.count}
                      </span>
                    </div>
                    <input
                      type="range"
                      min={10}
                      max={100}
                      step={5}
                      value={embers.count}
                      onChange={(e) => setEmbers((prev) => ({ ...prev, count: Number(e.target.value) }))}
                      className="w-full accent-amber-500"
                    />
                  </div>

                  <div>
                    <div className="mb-1.5 flex items-center justify-between">
                      <label className="font-mono text-[10px] font-bold uppercase tracking-widest text-amber-800 dark:text-amber-200/80">
                        Rise Speed
                      </label>
                      <span className="font-mono text-xs font-bold text-amber-600 dark:text-amber-300">
                        {embers.speed.toFixed(1)}x
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0.3}
                      max={2.5}
                      step={0.1}
                      value={embers.speed}
                      onChange={(e) => setEmbers((prev) => ({ ...prev, speed: Number(e.target.value) }))}
                      className="w-full accent-amber-500"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <div className="border border-amber-200 bg-white/70 px-3.5 py-2.5 font-mono text-[11px] uppercase text-amber-700 dark:border-orange-900/60 dark:bg-[#120a06] dark:text-amber-300/85">
                      Built for major launches, Eid &amp; milestone announcements.
                    </div>
                  </div>
                </div>
              </div>
            </div>

                        {/* 4. Meethi Eid (Eid-ul-Fitr / Choti Eid) Card */}
            <div className="relative flex flex-col justify-between border-2 border-emerald-600/80 bg-gradient-to-br from-emerald-50 via-white to-amber-50/70 p-6 shadow-[6px_6px_0_rgba(5,150,105,0.28)] dark:border-[#D4AF37]/60 dark:from-[#051a13] dark:via-[#072219] dark:to-[#1a1506] dark:shadow-[6px_6px_0_rgba(212,175,55,0.2)]">
              <div className="relative z-10 flex flex-col gap-4">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-emerald-200/80 pb-4 dark:border-[#D4AF37]/30">
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center border-2 border-emerald-600 bg-emerald-600/10 font-mono text-lg text-emerald-700 dark:border-[#D4AF37]/70 dark:bg-[#D4AF37]/10 dark:text-[#D4AF37]">
                      ☽
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h2 className="text-base font-black uppercase tracking-tight text-slate-900 dark:text-white">
                          Meethi Eid (Choti)
                        </h2>
                        <span className="border border-emerald-600/60 bg-emerald-600/10 px-2 py-0.5 font-mono text-[9px] font-bold uppercase tracking-widest text-emerald-800 dark:border-[#D4AF37]/60 dark:bg-[#D4AF37]/10 dark:text-[#D4AF37]">
                          {flavorTheme === "eid-fitr" ? "ACTIVE" : "READY"}
                        </span>
                      </div>
                      <p className="font-mono text-[10px] uppercase tracking-wider text-emerald-700/80 dark:text-[#f3d26b]/80">
                        Eid-ul-Fitr &middot; Emerald + Gold Starlight
                      </p>
                    </div>
                  </div>
                </div>
                <div className="border border-emerald-200 bg-white/75 px-3.5 py-2.5 font-mono text-[11px] text-emerald-800 dark:border-[#D4AF37]/30 dark:bg-[#04140e] dark:text-[#f3d26b]/90">
                  Twinkling golden starlight overlay with emerald-gold accents &amp; EID-UL-FITR header tag.
                </div>
                <button
                  type="button"
                  onClick={() => setFlavorTheme("eid-fitr")}
                  className={`w-full border-2 px-4 py-2 font-mono text-[11px] font-bold uppercase tracking-widest transition ${
                    flavorTheme === "eid-fitr"
                      ? "border-emerald-700 bg-emerald-700 text-amber-200 dark:border-[#D4AF37] dark:bg-[#D4AF37] dark:text-[#062118]"
                      : "border-emerald-600 bg-white text-emerald-900 hover:bg-emerald-700 hover:text-white dark:border-[#D4AF37]/60 dark:bg-[#062118] dark:text-[#D4AF37] dark:hover:bg-[#D4AF37] dark:hover:text-[#062118]"
                  }`}
                >
                  {flavorTheme === "eid-fitr" ? "Selected — Save to Apply" : "Adopt Meethi Eid"}
                </button>
              </div>
            </div>

            {/* 5. Bakra Eid (Eid-ul-Adha / Bari Eid) Card */}
            <div className="relative flex flex-col justify-between border-2 border-amber-700/80 bg-gradient-to-br from-amber-50 via-white to-orange-50/70 p-6 shadow-[6px_6px_0_rgba(180,83,9,0.28)] dark:border-amber-500/60 dark:from-[#1a0f05] dark:via-[#221307] dark:to-[#1a0d04] dark:shadow-[6px_6px_0_rgba(245,158,11,0.2)]">
              <div className="relative z-10 flex flex-col gap-4">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-amber-200/80 pb-4 dark:border-amber-500/30">
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center border-2 border-amber-700 bg-amber-700/10 font-mono text-lg text-amber-800 dark:border-amber-400/70 dark:bg-amber-500/10 dark:text-amber-300">
                      ◆
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h2 className="text-base font-black uppercase tracking-tight text-slate-900 dark:text-white">
                          Bakra Eid (Bari)
                        </h2>
                        <span className="border border-amber-700/60 bg-amber-700/10 px-2 py-0.5 font-mono text-[9px] font-bold uppercase tracking-widest text-amber-900 dark:border-amber-400/60 dark:bg-amber-500/10 dark:text-amber-300">
                          {flavorTheme === "eid-adha" ? "ACTIVE" : "READY"}
                        </span>
                      </div>
                      <p className="font-mono text-[10px] uppercase tracking-wider text-amber-800/80 dark:text-amber-300/80">
                        Eid-ul-Adha &middot; Bronze + Lantern Glow
                      </p>
                    </div>
                  </div>
                </div>
                <div className="border border-amber-200 bg-white/75 px-3.5 py-2.5 font-mono text-[11px] text-amber-900 dark:border-amber-500/30 dark:bg-[#140b04] dark:text-amber-200/90">
                  Warm dual fanoos/lantern top glow with antique bronze-amber accents &amp; EID-UL-ADHA header tag.
                </div>
                <button
                  type="button"
                  onClick={() => setFlavorTheme("eid-adha")}
                  className={`w-full border-2 px-4 py-2 font-mono text-[11px] font-bold uppercase tracking-widest transition ${
                    flavorTheme === "eid-adha"
                      ? "border-amber-700 bg-amber-700 text-white dark:border-amber-400 dark:bg-amber-500 dark:text-[#1a0d04]"
                      : "border-amber-700 bg-white text-amber-900 hover:bg-amber-700 hover:text-white dark:border-amber-400/60 dark:bg-[#1a0d04] dark:text-amber-300 dark:hover:bg-amber-500 dark:hover:text-[#1a0d04]"
                  }`}
                >
                  {flavorTheme === "eid-adha" ? "Selected — Save to Apply" : "Adopt Bakra Eid"}
                </button>
              </div>
            </div>
            {/* 6. Tactical Scanline Card (Identical Structure) */}
            <div className="relative flex flex-col justify-between border-2 border-slate-400/70 bg-gradient-to-br from-slate-50 via-white to-slate-100 p-6 shadow-[6px_6px_0_rgba(100,116,139,0.22)] dark:border-slate-600 dark:from-[#0f172a] dark:via-[#111827] dark:to-[#0b1120] dark:shadow-[6px_6px_0_rgba(148,163,184,0.12)]">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4 dark:border-slate-800">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center border-2 border-slate-400 bg-slate-200/60 text-slate-700 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-300">
                    <Shield className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="text-base font-black uppercase tracking-tight text-slate-900 dark:text-white">
                        Tactical Scanline
                      </h2>
                      <span className="border border-slate-400/60 bg-slate-200/40 px-2 py-0.5 font-mono text-[9px] font-bold uppercase tracking-widest text-slate-600 dark:border-slate-600 dark:bg-slate-800/60 dark:text-slate-400">
                        SOON
                      </span>
                    </div>
                    <p className="font-mono text-[10px] uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      Minimal CRT Grid + HUD Frame
                    </p>
                  </div>
                </div>
              </div>
              <p className="mt-4 text-xs text-slate-600 dark:text-slate-400">
                Ultra-faint scanline overlay for pure distraction-free reading.
              </p>
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 border-2 border-[#0f172a] bg-[#ff4d00] px-5 py-2.5 font-mono text-xs font-bold uppercase text-white transition hover:bg-[#0f172a] disabled:opacity-50 dark:border-slate-600"
            >
              <Save className="h-4 w-4" />
              {saving ? "Saving..." : "Save Flavor Settings"}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}





