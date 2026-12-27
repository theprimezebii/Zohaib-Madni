"use client";

import { useEffect, useState, type FormEvent } from "react";
import {
  Snowflake,
  Save,
  Sparkles,
  Terminal,
  Flame,
  Shield,
  Palette,
  Moon,
  Sun,
  Check,
} from "lucide-react";
import { useAdminUI } from "@/components/admin/AdminUIProvider";

type FlavorThemeId =
  | "original"
  | "snow"
  | "cyber"
  | "embers"
  | "emerald"
  | "cad"
  | "eid-fitr"
  | "eid-adha";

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

const COLOR_THEMES: {
  id: FlavorThemeId;
  name: string;
  hex: string;
}[] = [
  { id: "original", name: "Signal Orange", hex: "#ff4d00" },
  { id: "snow", name: "Frost Cyan", hex: "#38bdf8" },
  { id: "cyber", name: "Neon Green", hex: "#00ff66" },
  { id: "embers", name: "Molten Amber", hex: "#f97316" },
  { id: "emerald", name: "Emerald Green", hex: "#10b981" },
  { id: "cad", name: "Blueprint Blue", hex: "#3b82f6" },
  { id: "eid-fitr", name: "Royal Gold", hex: "#eab308" },
  { id: "eid-adha", name: "Antique Bronze", hex: "#d97706" },
];

export default function AdminFlavorsPage() {
  const { toast } = useAdminUI();
  const [snow, setSnow] = useState<SnowConfigState>(DEFAULT_SNOW);
  const [cyber, setCyber] = useState<CyberConfigState>(DEFAULT_CYBER);
  const [embers, setEmbers] = useState<EmbersConfigState>(DEFAULT_EMBERS);
  const [flavorTheme, setFlavorTheme] = useState<FlavorThemeId>("original");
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
          if (COLOR_THEMES.some((t) => t.id === data?.flavorTheme)) {
            setFlavorTheme(data.flavorTheme as FlavorThemeId);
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
        body: JSON.stringify({
          flavorTheme,
          snowConfig: snow,
          cyberConfig: cyber,
          embersConfig: embers,
        }),
      });
      if (!res.ok) throw new Error("Failed to save flavor settings");
      toast("Color theme & flavor settings saved", "success");
    } catch {
      toast("Could not save settings. Please try again.", "error");
    } finally {
      setSaving(false);
    }
  }

  const activeColor =
    COLOR_THEMES.find((t) => t.id === flavorTheme) ?? COLOR_THEMES[0];

  const eidFitrEnabled = flavorTheme === "eid-fitr";
  const eidAdhaEnabled = flavorTheme === "eid-adha";

  const activeEffects = [
    snow.enabled ? "Winter / Snow" : null,
    cyber.enabled ? "Cyber Rain" : null,
    embers.enabled ? "Embers" : null,
    eidFitrEnabled ? "Meethi Eid" : null,
    eidAdhaEnabled ? "Bakra Eid" : null,
  ].filter(Boolean) as string[];

  return (
    <div className="space-y-8 pb-8">
      {/* Header */}
      <div className="border-b-2 border-[#0f172a] pb-4 dark:border-slate-700">
        <p className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[#ff4d00]">
          CMS // Seasonal Flavors
        </p>
        <h1 className="mt-1 text-2xl font-black uppercase tracking-tight text-[#0f172a] dark:text-white">
          Site Colors &amp; Flavors
        </h1>
        <p className="mt-1 max-w-2xl text-xs text-slate-600 dark:text-slate-400">
          Pick any global color accent independently, then enable or disable any flavor below. Each flavor card always previews its own visual style.
        </p>
      </div>

      {loading ? (
        <div className="border-2 border-[#0f172a] bg-white p-10 text-center font-mono text-xs uppercase text-slate-500 dark:border-slate-700 dark:bg-[#111827] dark:text-slate-400">
          Loading configuration...
        </div>
      ) : (
        <form onSubmit={handleSave} className="space-y-10">
          {/* 01 / Site Color Theme (Pure color names) */}
          <section className="space-y-4">
            <div className="flex flex-wrap items-end justify-between gap-2 border-b-2 border-[#0f172a] pb-2 dark:border-slate-700">
              <div className="flex items-center gap-2">
                <Palette className="h-4 w-4 text-[#ff4d00]" />
                <h2 className="font-mono text-xs font-bold uppercase tracking-[0.2em] text-[#0f172a] dark:text-white">
                  <span className="mr-1.5 text-[#ff4d00]">01 /</span>
                  Site Color Theme
                </h2>
              </div>
              <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Selected:{" "}
                <span className="text-[#0f172a] dark:text-white">
                  {activeColor.name} ({activeColor.hex})
                </span>
              </span>
            </div>

            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {COLOR_THEMES.map((theme) => {
                const selected = flavorTheme === theme.id;
                return (
                  <button
                    key={theme.id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => setFlavorTheme(theme.id)}
                    className={`flex items-center justify-between border-2 p-3 text-left transition ${
                      selected
                        ? "border-[#0f172a] bg-[#0f172a] text-white dark:border-white dark:bg-white dark:text-[#0f172a]"
                        : "border-[#0f172a]/80 bg-white text-[#0f172a] hover:border-[#ff4d00] dark:border-slate-700 dark:bg-[#111827] dark:text-slate-200 dark:hover:border-[#ff4d00]"
                    }`}
                    style={
                      selected
                        ? { boxShadow: `4px 4px 0 ${theme.hex}` }
                        : undefined
                    }
                  >
                    <div className="flex items-center gap-3">
                      <span
                        className="h-7 w-7 shrink-0 border-2 border-[#0f172a] dark:border-slate-600"
                        style={{ backgroundColor: theme.hex }}
                      />
                      <div>
                        <p className="font-mono text-xs font-bold uppercase leading-tight">
                          {theme.name}
                        </p>
                        <p
                          className={`font-mono text-[10px] uppercase ${
                            selected
                              ? "text-slate-300 dark:text-slate-600"
                              : "text-slate-500 dark:text-slate-400"
                          }`}
                        >
                          {theme.hex}
                        </p>
                      </div>
                    </div>
                    {selected && (
                      <span
                        className="flex h-5 w-5 items-center justify-center text-[#0f172a]"
                        style={{ backgroundColor: theme.hex }}
                      >
                        <Check className="h-3.5 w-3.5" />
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </section>

          {/* 02 / Visual Effects & Flavors (Each card permanently reflects its own UI) */}
          <section className="space-y-4">
            <div className="flex flex-wrap items-end justify-between gap-2 border-b-2 border-[#0f172a] pb-2 dark:border-slate-700">
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-[#ff4d00]" />
                <h2 className="font-mono text-xs font-bold uppercase tracking-[0.2em] text-[#0f172a] dark:text-white">
                  <span className="mr-1.5 text-[#ff4d00]">02 /</span>
                  Visual Effects &amp; Flavors
                </h2>
              </div>
              <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Active:{" "}
                <span className="text-[#0f172a] dark:text-white">
                  {activeEffects.length > 0 ? activeEffects.join(" + ") : "None"}
                </span>
              </span>
            </div>

            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {/* Winter / Snow — Permanent frost cyan UI */}
              <div className="flex flex-col justify-between border-2 border-sky-500 bg-sky-50/70 p-5 shadow-[5px_5px_0_#38bdf8] dark:border-sky-400/80 dark:bg-[#071929]">
                <div className="space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-9 w-9 items-center justify-center border-2 border-sky-500 bg-sky-500 text-white">
                        <Snowflake className="h-4 w-4" />
                      </div>
                      <div>
                        <h3 className="font-mono text-xs font-bold uppercase text-sky-950 dark:text-sky-100">
                          Winter / Snow
                        </h3>
                        <p className="font-mono text-[10px] text-sky-700 dark:text-sky-300">
                          Canvas Flakes + Caps
                        </p>
                      </div>
                    </div>
                    <span
                      className={`border px-2 py-0.5 font-mono text-[9px] font-bold uppercase tracking-widest ${
                        snow.enabled
                          ? "border-sky-500 bg-sky-500 text-white"
                          : "border-sky-400/60 bg-transparent text-sky-700 dark:text-sky-300"
                      }`}
                    >
                      {snow.enabled ? "ON" : "OFF"}
                    </span>
                  </div>

                  <div className="space-y-3 border-t border-sky-200 pt-3 dark:border-sky-900">
                    <div>
                      <div className="mb-1 flex justify-between font-mono text-[10px] uppercase text-sky-800 dark:text-sky-200">
                        <span>Intensity</span>
                        <span className="font-bold">{snow.count}</span>
                      </div>
                      <input
                        type="range"
                        min={15}
                        max={120}
                        value={snow.count}
                        onChange={(e) =>
                          setSnow((s) => ({ ...s, count: Number(e.target.value) }))
                        }
                        className="w-full accent-sky-500"
                      />
                    </div>
                    <div>
                      <div className="mb-1 flex justify-between font-mono text-[10px] uppercase text-sky-800 dark:text-sky-200">
                        <span>Fall Speed</span>
                        <span className="font-bold">{snow.speed.toFixed(1)}x</span>
                      </div>
                      <input
                        type="range"
                        min={0.5}
                        max={2.5}
                        step={0.1}
                        value={snow.speed}
                        onChange={(e) =>
                          setSnow((s) => ({ ...s, speed: Number(e.target.value) }))
                        }
                        className="w-full accent-sky-500"
                      />
                    </div>
                    <label className="flex cursor-pointer items-center justify-between pt-1 font-mono text-[10px] font-bold uppercase text-sky-900 dark:text-sky-200">
                      <span>Selective Snow Caps</span>
                      <input
                        type="checkbox"
                        checked={snow.caps}
                        onChange={(e) =>
                          setSnow((s) => ({ ...s, caps: e.target.checked }))
                        }
                        className="h-4 w-4 accent-sky-500"
                      />
                    </label>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => { const next = !snow.enabled; setSnow((s) => ({ ...s, enabled: next })); if (next) { setCyber((c) => ({ ...c, enabled: false })); setEmbers((e) => ({ ...e, enabled: false })); } }}
                  className={`mt-5 w-full border-2 border-sky-500 py-2 font-mono text-[11px] font-bold uppercase transition ${
                    snow.enabled
                      ? "bg-sky-500 text-white hover:bg-sky-600"
                      : "bg-white text-sky-700 hover:bg-sky-100 dark:bg-transparent dark:text-sky-300 dark:hover:bg-sky-950"
                  }`}
                >
                  {snow.enabled ? "Disable" : "Enable"}
                </button>
              </div>

              {/* Cyber Rain — Permanent neon green terminal UI */}
              <div className="flex flex-col justify-between border-2 border-emerald-500 bg-emerald-50/70 p-5 shadow-[5px_5px_0_#00ff66] dark:border-[#00ff66] dark:bg-[#04160b]">
                <div className="space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-9 w-9 items-center justify-center border-2 border-emerald-600 bg-emerald-600 text-white dark:border-[#00ff66] dark:bg-[#00ff66] dark:text-[#04160b]">
                        <Terminal className="h-4 w-4" />
                      </div>
                      <div>
                        <h3 className="font-mono text-xs font-bold uppercase text-emerald-950 dark:text-[#9FEF00]">
                          Cyber Rain
                        </h3>
                        <p className="font-mono text-[10px] text-emerald-700 dark:text-emerald-300">
                          Neon Hex Streaks
                        </p>
                      </div>
                    </div>
                    <span
                      className={`border px-2 py-0.5 font-mono text-[9px] font-bold uppercase tracking-widest ${
                        cyber.enabled
                          ? "border-emerald-600 bg-emerald-600 text-white dark:border-[#00ff66] dark:bg-[#00ff66] dark:text-[#04160b]"
                          : "border-emerald-500/60 bg-transparent text-emerald-700 dark:text-[#00ff66]"
                      }`}
                    >
                      {cyber.enabled ? "ON" : "OFF"}
                    </span>
                  </div>

                  <div className="space-y-3 border-t border-emerald-200 pt-3 dark:border-emerald-900">
                    <div>
                      <div className="mb-1 flex justify-between font-mono text-[10px] uppercase text-emerald-800 dark:text-emerald-200">
                        <span>Intensity</span>
                        <span className="font-bold">{cyber.count}</span>
                      </div>
                      <input
                        type="range"
                        min={15}
                        max={100}
                        value={cyber.count}
                        onChange={(e) =>
                          setCyber((c) => ({ ...c, count: Number(e.target.value) }))
                        }
                        className="w-full accent-emerald-500"
                      />
                    </div>
                    <div>
                      <div className="mb-1 flex justify-between font-mono text-[10px] uppercase text-emerald-800 dark:text-emerald-200">
                        <span>Fall Speed</span>
                        <span className="font-bold">{cyber.speed.toFixed(1)}x</span>
                      </div>
                      <input
                        type="range"
                        min={0.5}
                        max={2.5}
                        step={0.1}
                        value={cyber.speed}
                        onChange={(e) =>
                          setCyber((c) => ({ ...c, speed: Number(e.target.value) }))
                        }
                        className="w-full accent-emerald-500"
                      />
                    </div>
                    <p className="pt-1 text-[11px] text-emerald-800/80 dark:text-emerald-300/80">
                      Best for CTF write-up drops &amp; late-night labs.
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => { const next = !cyber.enabled; setCyber((c) => ({ ...c, enabled: next })); if (next) { setSnow((s) => ({ ...s, enabled: false })); setEmbers((e) => ({ ...e, enabled: false })); } }}
                  className={`mt-5 w-full border-2 border-emerald-600 py-2 font-mono text-[11px] font-bold uppercase transition dark:border-[#00ff66] ${
                    cyber.enabled
                      ? "bg-emerald-600 text-white hover:bg-emerald-700 dark:bg-[#00ff66] dark:text-[#04160b] dark:hover:opacity-90"
                      : "bg-white text-emerald-800 hover:bg-emerald-100 dark:bg-transparent dark:text-[#00ff66] dark:hover:bg-emerald-950"
                  }`}
                >
                  {cyber.enabled ? "Disable" : "Enable"}
                </button>
              </div>

              {/* Embers / Launch — Permanent molten orange UI */}
              <div className="flex flex-col justify-between border-2 border-orange-500 bg-orange-50/70 p-5 shadow-[5px_5px_0_#f97316] dark:border-orange-500 dark:bg-[#1f0e05]">
                <div className="space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-9 w-9 items-center justify-center border-2 border-orange-500 bg-orange-500 text-white">
                        <Flame className="h-4 w-4" />
                      </div>
                      <div>
                        <h3 className="font-mono text-xs font-bold uppercase text-orange-950 dark:text-orange-100">
                          Embers / Launch
                        </h3>
                        <p className="font-mono text-[10px] text-orange-700 dark:text-orange-300">
                          Rising Sparks + Heat
                        </p>
                      </div>
                    </div>
                    <span
                      className={`border px-2 py-0.5 font-mono text-[9px] font-bold uppercase tracking-widest ${
                        embers.enabled
                          ? "border-orange-500 bg-orange-500 text-white"
                          : "border-orange-400/60 bg-transparent text-orange-700 dark:text-orange-300"
                      }`}
                    >
                      {embers.enabled ? "ON" : "OFF"}
                    </span>
                  </div>

                  <div className="space-y-3 border-t border-orange-200 pt-3 dark:border-orange-900">
                    <div>
                      <div className="mb-1 flex justify-between font-mono text-[10px] uppercase text-orange-800 dark:text-orange-200">
                        <span>Intensity</span>
                        <span className="font-bold">{embers.count}</span>
                      </div>
                      <input
                        type="range"
                        min={15}
                        max={100}
                        value={embers.count}
                        onChange={(e) =>
                          setEmbers((s) => ({ ...s, count: Number(e.target.value) }))
                        }
                        className="w-full accent-orange-500"
                      />
                    </div>
                    <div>
                      <div className="mb-1 flex justify-between font-mono text-[10px] uppercase text-orange-800 dark:text-orange-200">
                        <span>Rise Speed</span>
                        <span className="font-bold">{embers.speed.toFixed(1)}x</span>
                      </div>
                      <input
                        type="range"
                        min={0.5}
                        max={2.5}
                        step={0.1}
                        value={embers.speed}
                        onChange={(e) =>
                          setEmbers((s) => ({ ...s, speed: Number(e.target.value) }))
                        }
                        className="w-full accent-orange-500"
                      />
                    </div>
                    <p className="pt-1 text-[11px] text-orange-800/80 dark:text-orange-300/80">
                      Built for major launches &amp; milestone drops.
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => { const next = !embers.enabled; setEmbers((e) => ({ ...e, enabled: next })); if (next) { setSnow((s) => ({ ...s, enabled: false })); setCyber((c) => ({ ...c, enabled: false })); } }}
                  className={`mt-5 w-full border-2 border-orange-500 py-2 font-mono text-[11px] font-bold uppercase transition ${
                    embers.enabled
                      ? "bg-orange-500 text-white hover:bg-orange-600"
                      : "bg-white text-orange-800 hover:bg-orange-100 dark:bg-transparent dark:text-orange-300 dark:hover:bg-orange-950"
                  }`}
                >
                  {embers.enabled ? "Disable" : "Enable"}
                </button>
              </div>

              {/* Meethi Eid — Permanent emerald + gold UI */}
              <div className="flex flex-col justify-between border-2 border-yellow-500 bg-yellow-50/70 p-5 shadow-[5px_5px_0_#eab308] dark:border-yellow-500/90 dark:bg-[#081c15]">
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-9 w-9 items-center justify-center border-2 border-yellow-600 bg-yellow-500 text-[#081c15]">
                        <Moon className="h-4 w-4" />
                      </div>
                      <div>
                        <h3 className="font-mono text-xs font-bold uppercase text-yellow-950 dark:text-yellow-200">
                          Meethi Eid
                        </h3>
                        <p className="font-mono text-[10px] text-emerald-800 dark:text-emerald-300">
                          Eid-ul-Fitr Starlight
                        </p>
                      </div>
                    </div>
                    <span
                      className={`border px-2 py-0.5 font-mono text-[9px] font-bold uppercase tracking-widest ${
                        eidFitrEnabled
                          ? "border-yellow-500 bg-yellow-500 text-[#081c15]"
                          : "border-yellow-500/70 bg-transparent text-yellow-800 dark:text-yellow-300"
                      }`}
                    >
                      {eidFitrEnabled ? "ON" : "OFF"}
                    </span>
                  </div>
                  <p className="border-t border-yellow-300/70 pt-3 text-xs text-emerald-950/80 dark:border-emerald-900 dark:text-emerald-100/80">
                    Twinkling golden starlight overlay, festive crescent styling, and the EID-UL-FITR header badge.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setFlavorTheme(eidFitrEnabled ? "original" : "eid-fitr")
                  }
                  className={`mt-5 w-full border-2 border-yellow-500 py-2 font-mono text-[11px] font-bold uppercase transition ${
                    eidFitrEnabled
                      ? "bg-yellow-500 text-[#081c15] hover:bg-yellow-400"
                      : "bg-white text-yellow-900 hover:bg-yellow-100 dark:bg-transparent dark:text-yellow-300 dark:hover:bg-emerald-950"
                  }`}
                >
                  {eidFitrEnabled ? "Disable" : "Enable"}
                </button>
              </div>

              {/* Bakra Eid — Permanent bronze + amber UI */}
              <div className="flex flex-col justify-between border-2 border-amber-600 bg-amber-50/70 p-5 shadow-[5px_5px_0_#d97706] dark:border-amber-500/90 dark:bg-[#1c1208]">
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-9 w-9 items-center justify-center border-2 border-amber-700 bg-amber-600 text-white">
                        <Sun className="h-4 w-4" />
                      </div>
                      <div>
                        <h3 className="font-mono text-xs font-bold uppercase text-amber-950 dark:text-amber-200">
                          Bakra Eid
                        </h3>
                        <p className="font-mono text-[10px] text-amber-800 dark:text-amber-300">
                          Eid-ul-Adha Lanterns
                        </p>
                      </div>
                    </div>
                    <span
                      className={`border px-2 py-0.5 font-mono text-[9px] font-bold uppercase tracking-widest ${
                        eidAdhaEnabled
                          ? "border-amber-600 bg-amber-600 text-white"
                          : "border-amber-600/70 bg-transparent text-amber-800 dark:text-amber-300"
                      }`}
                    >
                      {eidAdhaEnabled ? "ON" : "OFF"}
                    </span>
                  </div>
                  <p className="border-t border-amber-300/70 pt-3 text-xs text-amber-950/80 dark:border-amber-900 dark:text-amber-100/80">
                    Warm dual lantern glow, antique bronze accents, and the EID-UL-ADHA header badge.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setFlavorTheme(eidAdhaEnabled ? "original" : "eid-adha")
                  }
                  className={`mt-5 w-full border-2 border-amber-600 py-2 font-mono text-[11px] font-bold uppercase transition ${
                    eidAdhaEnabled
                      ? "bg-amber-600 text-white hover:bg-amber-500"
                      : "bg-white text-amber-900 hover:bg-amber-100 dark:bg-transparent dark:text-amber-300 dark:hover:bg-amber-950"
                  }`}
                >
                  {eidAdhaEnabled ? "Disable" : "Enable"}
                </button>
              </div>

              {/* Tactical Scanline — Permanent monochrome CRT UI */}
              <div className="flex flex-col justify-between border-2 border-dashed border-slate-400 bg-slate-100/70 p-5 shadow-[5px_5px_0_#64748b] dark:border-slate-600 dark:bg-[#0b1120]">
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-9 w-9 items-center justify-center border-2 border-slate-500 bg-slate-600 text-white">
                        <Shield className="h-4 w-4" />
                      </div>
                      <div>
                        <h3 className="font-mono text-xs font-bold uppercase text-slate-900 dark:text-slate-100">
                          Tactical Scanline
                        </h3>
                        <p className="font-mono text-[10px] text-slate-600 dark:text-slate-400">
                          Minimal CRT Grid + HUD
                        </p>
                      </div>
                    </div>
                    <span className="border border-slate-400/70 bg-transparent px-2 py-0.5 font-mono text-[9px] font-bold uppercase tracking-widest text-slate-600 dark:border-slate-500 dark:text-slate-300">
                      SOON
                    </span>
                  </div>
                  <p className="border-t border-slate-300 pt-3 text-xs text-slate-600 dark:border-slate-800 dark:text-slate-400">
                    Ultra-faint scanline overlay for distraction-free reading.
                  </p>
                </div>
                <button
                  type="button"
                  disabled
                  className="mt-5 w-full cursor-not-allowed border-2 border-slate-400 bg-transparent py-2 font-mono text-[11px] font-bold uppercase text-slate-500 dark:border-slate-600 dark:text-slate-400"
                >
                  Coming Soon
                </button>
              </div>
            </div>
          </section>

          {/* Inline Save Bar (normal page flow, never sticky) */}
          <div className="flex flex-col gap-3 border-2 border-[#0f172a] bg-white p-4 sm:flex-row sm:items-center sm:justify-between dark:border-slate-700 dark:bg-[#111827]">
            <p className="font-mono text-[11px] uppercase tracking-wider text-slate-600 dark:text-slate-300">
              Color:{" "}
              <span className="font-bold text-[#0f172a] dark:text-white">
                {activeColor.name}
              </span>{" "}
              <span className="mx-1.5 text-slate-400">|</span> Flavors:{" "}
              <span className="font-bold text-[#0f172a] dark:text-white">
                {activeEffects.length > 0 ? activeEffects.join(", ") : "None"}
              </span>
            </p>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center justify-center gap-2 border-2 border-[#0f172a] bg-[#ff4d00] px-5 py-2.5 font-mono text-xs font-bold uppercase text-white transition hover:bg-[#0f172a] disabled:opacity-50 dark:border-slate-600"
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