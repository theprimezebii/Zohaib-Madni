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
  | "eid-adha"
  | "scanline" | "pcb" | "glass" | "forge";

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
  { id: "scanline", name: "HUD Cyan", hex: "#00d4ff" },
];

const FLAVOR_COLOR_MAP: Record<string, string> = {
  snow: "snow",
  cyber: "cyber",
  embers: "embers",
  "eid-fitr": "eid-fitr",
  "eid-adha": "eid-adha",
  scanline: "scanline",
  pcb: "emerald",
  glass: "snow",
  cad: "cad",
  forge: "original",
};

function getIslamicDateISO(
  targetMonth: number,
  targetDay: number,
  year: number
): string | null {
  try {
    const fmt = new Intl.DateTimeFormat("en-u-ca-islamic-umalqura", {
      month: "numeric",
      day: "numeric",
    });
    for (let m = 0; m < 12; m++) {
      for (let d = 1; d <= 31; d++) {
        const dt = new Date(Date.UTC(year, m, d));
        if (dt.getUTCMonth() !== m) continue;
        const parts = fmt.formatToParts(dt);
        const im = Number(parts.find((p) => p.type === "month")?.value);
        const id = Number(parts.find((p) => p.type === "day")?.value);
        if (im === targetMonth && id === targetDay) {
          return dt.toISOString().slice(0, 10);
        }
      }
    }
  } catch {
    return null;
  }
  return null;
}

function addDaysISO(iso: string, days: number): string {
  const dt = new Date(`${iso}T00:00:00Z`);
  dt.setUTCDate(dt.getUTCDate() + days);
  return dt.toISOString().slice(0, 10);
}

function getPresetDatesForFlavor(
  flavor: "snow" | "cyber" | "embers" | "eid-fitr" | "eid-adha" | "scanline" | "pcb" | "glass" | "cad" | "forge"
): { startDate: string; endDate: string } {
  const today = new Date();
  const year = today.getFullYear();
  const todayISO = today.toISOString().slice(0, 10);

  if (flavor === "eid-fitr") {
    // Shawwal 1-3 (10th Islamic month)
    let start = getIslamicDateISO(10, 1, year);
    if (!start || addDaysISO(start, 2) < todayISO) {
      start = getIslamicDateISO(10, 1, year + 1) ?? `${year + 1}-03-10`;
    }
    return { startDate: start, endDate: addDaysISO(start, 2) };
  }

  if (flavor === "eid-adha") {
    // Dhul Hijjah 10-12 (12th Islamic month)
    let start = getIslamicDateISO(12, 10, year);
    if (!start || addDaysISO(start, 2) < todayISO) {
      start = getIslamicDateISO(12, 10, year + 1) ?? `${year + 1}-05-16`;
    }
    return { startDate: start, endDate: addDaysISO(start, 2) };
  }

  if (flavor === "snow") {
    // Winter season: Dec 21 - Jan 31
    return {
      startDate: `${year}-12-21`,
      endDate: `${year + 1}-01-31`,
    };
  }

  // Default 7-day window starting today for cyber / embers / scanline
  return {
    startDate: todayISO,
    endDate: addDaysISO(todayISO, 6),
  };
}

export default function AdminFlavorsPage() {
  const { toast } = useAdminUI();
  const [snow, setSnow] = useState<SnowConfigState>(DEFAULT_SNOW);
  const [cyber, setCyber] = useState<CyberConfigState>(DEFAULT_CYBER);
  const [embers, setEmbers] = useState<EmbersConfigState>(DEFAULT_EMBERS);
  const [flavorTheme, setFlavorTheme] = useState<FlavorThemeId>("original");
  const [schedule, setSchedule] = useState({
    enabled: false,
    flavor: "snow" as "snow" | "cyber" | "embers" | "eid-fitr" | "eid-adha" | "scanline" | "pcb" | "glass" | "cad" | "forge",
    startDate: "",
    endDate: "",
  });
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
          if (data?.flavorSchedule) {
            setSchedule({
              enabled: Boolean(data.flavorSchedule.enabled),
              flavor: (data.flavorSchedule.flavor ?? "snow") as "snow" | "cyber" | "embers" | "eid-fitr" | "eid-adha" | "scanline" | "pcb" | "glass" | "cad" | "forge",
              startDate: String(data.flavorSchedule.startDate ?? ""),
              endDate: String(data.flavorSchedule.endDate ?? ""),
            });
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
          flavorSchedule: schedule,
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

  const mappedColorId = FLAVOR_COLOR_MAP[flavorTheme] ?? flavorTheme;
  const activeColor =
    COLOR_THEMES.find((t) => t.id === mappedColorId) ?? COLOR_THEMES[0];

  const eidFitrEnabled = flavorTheme === "eid-fitr";
  const eidAdhaEnabled = flavorTheme === "eid-adha";
  const scanlineEnabled = flavorTheme === "scanline";
  const pcbEnabled = flavorTheme === "pcb";
  const glassEnabled = flavorTheme === "glass";
  const cadEnabled = flavorTheme === "cad";
  const forgeEnabled = flavorTheme === "forge";

  const activeEffects = [
    snow.enabled ? "Winter / Snow" : null,
    cyber.enabled ? "Cyber Rain" : null,
    embers.enabled ? "Embers" : null,
    eidFitrEnabled ? "Meethi Eid" : null,
    eidAdhaEnabled ? "Bakra Eid" : null,
    scanlineEnabled ? "Tactical Scanline" : null,
    pcbEnabled ? "Circuit / PCB Trace" : null,
    glassEnabled ? "Liquid Glass / Prism" : null,
    cadEnabled ? "Kinetic Blueprint / CAD" : null,
    forgeEnabled ? "Magma / Forged Steel" : null,
  ].filter(Boolean) as string[];

  const handleResetDefault = () => {
    setFlavorTheme("original");
    setSnow((s) => ({ ...s, enabled: false }));
    setCyber((c) => ({ ...c, enabled: false }));
    setEmbers((e) => ({ ...e, enabled: false }));
    setSchedule((s) => ({ ...s, enabled: false, startDate: "", endDate: "" }));
  };
  return (
    <form onSubmit={handleSave} className="space-y-8 pb-8">
      {/* Header with Save button inline in normal page flow (not sticky) */}
      <div className="flex flex-col gap-4 border-b-2 border-[#0f172a] pb-4 sm:flex-row sm:items-end sm:justify-between dark:border-slate-700">
        <div>
          <p className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[#ff4d00]">
            CMS // Seasonal Flavors
          </p>
          <h1 className="mt-1 text-2xl font-black uppercase tracking-tight text-[#0f172a] dark:text-white">
            Site Colors &amp; Flavors
          </h1>
          <p className="mt-1 max-w-2xl text-xs text-slate-600 dark:text-slate-400">
            Enabling a flavor auto-selects its matching color accent. Each card renders a live preview of its real site visuals.
          </p>
        </div>


      </div>

      {loading ? (
        <div className="border-2 border-[#0f172a] bg-white p-10 text-center font-mono text-xs uppercase text-slate-500 dark:border-slate-700 dark:bg-[#111827] dark:text-slate-400">
          Loading configuration...
        </div>
      ) : (
        <div className="space-y-10">
          {/* 01 / Site Color Theme */}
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

            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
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

          {/* 02 / Visual Effects & Flavors (Each card displays its actual SVG/CSS theme artwork) */}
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
              {/* Winter / Snow — Real snowflake SVG pattern */}
              <div
                className="flex flex-col justify-between border-2 border-sky-500 bg-sky-50/90 p-5 shadow-[5px_5px_0_#38bdf8] dark:border-sky-400/80 dark:bg-[#071929]"
                style={{
                  backgroundImage:
                    'radial-gradient(circle at 18% 12%, rgba(56,189,248,0.22), transparent 48%), url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'120\' height=\'120\' viewBox=\'0 0 120 120\'%3E%3Cg stroke=\'%2338bdf8\' stroke-opacity=\'0.26\' stroke-width=\'1.2\' fill=\'none\'%3E%3Cpath d=\'M30 14v24M18 26h24M22 18l16 16M38 18L22 34\'/%3E%3Cpath d=\'M92 72v20M82 82h20M85 75l14 14M99 75L85 89\'/%3E%3Ccircle cx=\'92\' cy=\'26\' r=\'2\' fill=\'%237dd3fc\' fill-opacity=\'0.35\'/%3E%3C/g%3E%3C/svg%3E")',
                }}
              >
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

                  <div className="space-y-3 border-t border-sky-300/60 pt-3 dark:border-sky-800/80">
                    <div>
                      <div className="mb-1 flex justify-between font-mono text-[10px] uppercase text-sky-900 dark:text-sky-200">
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
                      <div className="mb-1 flex justify-between font-mono text-[10px] uppercase text-sky-900 dark:text-sky-200">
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
                  onClick={() => {
                    const next = !snow.enabled;
                    setSnow((s) => ({ ...s, enabled: next }));
                    if (next) {
                      setFlavorTheme("snow");
                      setCyber((c) => ({ ...c, enabled: false }));
                      setEmbers((e) => ({ ...e, enabled: false }));
                    }
                  }}
                  className={`mt-5 w-full border-2 border-sky-500 py-2 font-mono text-[11px] font-bold uppercase transition ${
                    snow.enabled
                      ? "bg-sky-500 text-white hover:bg-sky-600"
                      : "bg-white/80 text-sky-800 hover:bg-sky-100 dark:bg-sky-950/60 dark:text-sky-300 dark:hover:bg-sky-900/60"
                  }`}
                >
                  {snow.enabled ? "Disable" : "Enable"}
                </button>
              </div>

              {/* Cyber Rain — Real circuit trace SVG pattern */}
              <div
                className="flex flex-col justify-between border-2 border-emerald-500 bg-emerald-50/90 p-5 shadow-[5px_5px_0_#00ff66] dark:border-[#00ff66] dark:bg-[#04160b]"
                style={{
                  backgroundImage:
                    'radial-gradient(circle at 18% 12%, rgba(0,255,102,0.16), transparent 48%), url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'120\' height=\'120\' viewBox=\'0 0 120 120\'%3E%3Cg stroke=\'%2300ff66\' stroke-opacity=\'0.2\' stroke-width=\'1.1\' fill=\'none\'%3E%3Cpath d=\'M0 28h28l10 10h34\'/%3E%3Cpath d=\'M120 84H84l-8-8H46\'/%3E%3Ccircle cx=\'72\' cy=\'38\' r=\'2.2\' fill=\'%2300ff66\' fill-opacity=\'0.28\'/%3E%3Ccircle cx=\'46\' cy=\'76\' r=\'2.2\' fill=\'%2300ff66\' fill-opacity=\'0.28\'/%3E%3C/g%3E%3C/svg%3E")',
                }}
              >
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

                  <div className="space-y-3 border-t border-emerald-300/60 pt-3 dark:border-emerald-800/80">
                    <div>
                      <div className="mb-1 flex justify-between font-mono text-[10px] uppercase text-emerald-900 dark:text-emerald-200">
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
                      <div className="mb-1 flex justify-between font-mono text-[10px] uppercase text-emerald-900 dark:text-emerald-200">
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
                    <p className="pt-1 text-[11px] text-emerald-900/80 dark:text-emerald-300/80">
                      Best for CTF write-up drops &amp; late-night labs.
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    const next = !cyber.enabled;
                    setCyber((c) => ({ ...c, enabled: next }));
                    if (next) {
                      setFlavorTheme("cyber");
                      setSnow((s) => ({ ...s, enabled: false }));
                      setEmbers((e) => ({ ...e, enabled: false }));
                    }
                  }}
                  className={`mt-5 w-full border-2 border-emerald-600 py-2 font-mono text-[11px] font-bold uppercase transition dark:border-[#00ff66] ${
                    cyber.enabled
                      ? "bg-emerald-600 text-white hover:bg-emerald-700 dark:bg-[#00ff66] dark:text-[#04160b] dark:hover:opacity-90"
                      : "bg-white/80 text-emerald-900 hover:bg-emerald-100 dark:bg-emerald-950/60 dark:text-[#00ff66] dark:hover:bg-emerald-900/60"
                  }`}
                >
                  {cyber.enabled ? "Disable" : "Enable"}
                </button>
              </div>

              {/* Embers / Launch — Real rising ember SVG pattern */}
              <div
                className="flex flex-col justify-between border-2 border-orange-500 bg-orange-50/90 p-5 shadow-[5px_5px_0_#f97316] dark:border-orange-500 dark:bg-[#1f0e05]"
                style={{
                  backgroundImage:
                    'radial-gradient(circle at 80% 85%, rgba(249,115,22,0.22), transparent 52%), url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'120\' height=\'120\' viewBox=\'0 0 120 120\'%3E%3Cg fill=\'%23f97316\' fill-opacity=\'0.24\'%3E%3Cpolygon points=\'26,20 30,28 26,36 22,28\'/%3E%3Cpolygon points=\'92,72 95,78 92,84 89,78\'/%3E%3Ccircle cx=\'72\' cy=\'24\' r=\'2\'/%3E%3Ccircle cx=\'40\' cy=\'92\' r=\'2.5\'/%3E%3C/g%3E%3Cpath d=\'M18 106 L34 80 M84 102 L98 80\' stroke=\'%23fb923c\' stroke-opacity=\'0.2\' stroke-width=\'1.1\'/%3E%3C/svg%3E")',
                }}
              >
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

                  <div className="space-y-3 border-t border-orange-300/60 pt-3 dark:border-orange-800/80">
                    <div>
                      <div className="mb-1 flex justify-between font-mono text-[10px] uppercase text-orange-900 dark:text-orange-200">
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
                      <div className="mb-1 flex justify-between font-mono text-[10px] uppercase text-orange-900 dark:text-orange-200">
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
                    <p className="pt-1 text-[11px] text-orange-900/80 dark:text-orange-300/80">
                      Built for major launches &amp; milestone drops.
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    const next = !embers.enabled;
                    setEmbers((e) => ({ ...e, enabled: next }));
                    if (next) {
                      setFlavorTheme("embers");
                      setSnow((s) => ({ ...s, enabled: false }));
                      setCyber((c) => ({ ...c, enabled: false }));
                    }
                  }}
                  className={`mt-5 w-full border-2 border-orange-500 py-2 font-mono text-[11px] font-bold uppercase transition ${
                    embers.enabled
                      ? "bg-orange-500 text-white hover:bg-orange-600"
                      : "bg-white/80 text-orange-900 hover:bg-orange-100 dark:bg-orange-950/60 dark:text-orange-300 dark:hover:bg-orange-900/60"
                  }`}
                >
                  {embers.enabled ? "Disable" : "Enable"}
                </button>
              </div>

              {/* Meethi Eid — Real 8-point star + crescent SVG artwork */}
              <div
                className="flex flex-col justify-between border-2 border-yellow-500 bg-yellow-50/90 p-5 shadow-[5px_5px_0_#eab308] dark:border-yellow-500/90 dark:bg-[#081c15]"
                style={{
                  backgroundImage:
                    'radial-gradient(circle at 82% 16%, rgba(234,179,8,0.22), transparent 46%), url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'140\' height=\'140\' viewBox=\'0 0 140 140\'%3E%3Cg fill=\'none\' stroke=\'%23eab308\' stroke-opacity=\'0.22\' stroke-width=\'1.1\'%3E%3Cpolygon points=\'70,18 82,36 104,36 92,54 104,72 82,72 70,90 58,72 36,72 48,54 36,36 58,36\'/%3E%3C/g%3E%3Cpath d=\'M22 22 A8 8 0 1 0 30 34 A6.5 6.5 0 1 1 22 22 Z\' fill=\'%23eab308\' fill-opacity=\'0.28\'/%3E%3Cpolygon points=\'116,106 118,111 123,111 119,114 120,119 116,116 112,119 113,114 109,111 114,111\' fill=\'%2310b981\' fill-opacity=\'0.28\'/%3E%3C/svg%3E")',
                }}
              >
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
                  <p className="border-t border-yellow-300/70 pt-3 text-xs text-emerald-950/90 dark:border-emerald-900 dark:text-emerald-100/90">
                    Twinkling golden starlight overlay, emerald crescent motif, and the EID-UL-FITR header badge.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const next = !eidFitrEnabled; setFlavorTheme(next ? "eid-fitr" : "original"); if (next) { setSnow((s) => ({ ...s, enabled: false })); setCyber((c) => ({ ...c, enabled: false })); setEmbers((e) => ({ ...e, enabled: false })); }
                  }}
                  className={`mt-5 w-full border-2 border-yellow-500 py-2 font-mono text-[11px] font-bold uppercase transition ${
                    eidFitrEnabled
                      ? "bg-yellow-500 text-[#081c15] hover:bg-yellow-400"
                      : "bg-white/80 text-yellow-950 hover:bg-yellow-100 dark:bg-emerald-950/60 dark:text-yellow-300 dark:hover:bg-emerald-900/60"
                  }`}
                >
                  {eidFitrEnabled ? "Disable" : "Enable"}
                </button>
              </div>

              {/* Bakra Eid — Real lantern + arch lattice SVG artwork */}
              <div
                className="flex flex-col justify-between border-2 border-amber-600 bg-amber-50/90 p-5 shadow-[5px_5px_0_#d97706] dark:border-amber-500/90 dark:bg-[#1c1208]"
                style={{
                  backgroundImage:
                    'radial-gradient(circle at 18% 18%, rgba(245,158,11,0.22), transparent 46%), url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'140\' height=\'140\' viewBox=\'0 0 140 140\'%3E%3Cg fill=\'none\' stroke=\'%23d97706\' stroke-opacity=\'0.22\' stroke-width=\'1.1\'%3E%3Cpath d=\'M70 10 L82 28 L82 54 L70 64 L58 54 L58 28 Z\'/%3E%3Cline x1=\'70\' y1=\'0\' x2=\'70\' y2=\'10\'/%3E%3Cpath d=\'M16 108 Q30 84 44 108 T72 108 T100 108 T128 108\' stroke-opacity=\'0.18\'/%3E%3C/g%3E%3Cpath d=\'M22 30 A7 7 0 1 0 29 40 A5.5 5.5 0 1 1 22 30 Z\' fill=\'%23f59e0b\' fill-opacity=\'0.28\'/%3E%3C/svg%3E")',
                }}
              >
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
                  <p className="border-t border-amber-300/70 pt-3 text-xs text-amber-950/90 dark:border-amber-900 dark:text-amber-100/90">
                    Warm dual lantern glow, antique bronze accents, and the EID-UL-ADHA header badge.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const next = !eidAdhaEnabled; setFlavorTheme(next ? "eid-adha" : "original"); if (next) { setSnow((s) => ({ ...s, enabled: false })); setCyber((c) => ({ ...c, enabled: false })); setEmbers((e) => ({ ...e, enabled: false })); }
                  }}
                  className={`mt-5 w-full border-2 border-amber-600 py-2 font-mono text-[11px] font-bold uppercase transition ${
                    eidAdhaEnabled
                      ? "bg-amber-600 text-white hover:bg-amber-500"
                      : "bg-white/80 text-amber-950 hover:bg-amber-100 dark:bg-amber-950/60 dark:text-amber-300 dark:hover:bg-amber-900/60"
                  }`}
                >
                  {eidAdhaEnabled ? "Disable" : "Enable"}
                </button>
              </div>

              {/* Tactical Scanline — NOW LIVE with real CRT scanline + HUD grid */}
              <div
                className="flex flex-col justify-between border-2 border-cyan-500 bg-slate-100/90 p-5 shadow-[5px_5px_0_#00d4ff] dark:border-[#00d4ff] dark:bg-[#05080f]"
                style={{
                  backgroundImage:
                    "repeating-linear-gradient(0deg, rgba(0,212,255,0.08) 0px, rgba(0,212,255,0.08) 1px, transparent 1px, transparent 4px), linear-gradient(to right, rgba(0,212,255,0.09) 1px, transparent 1px), linear-gradient(to bottom, rgba(0,212,255,0.09) 1px, transparent 1px)",
                  backgroundSize: "100% 4px, 28px 28px, 28px 28px",
                }}
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-9 w-9 items-center justify-center border-2 border-cyan-600 bg-cyan-500 text-[#05080f] dark:border-[#00d4ff] dark:bg-[#00d4ff]">
                        <Shield className="h-4 w-4" />
                      </div>
                      <div>
                        <h3 className="font-mono text-xs font-bold uppercase text-slate-950 dark:text-cyan-100">
                          Tactical Scanline
                        </h3>
                        <p className="font-mono text-[10px] text-cyan-800 dark:text-[#00d4ff]">
                          CRT Grid + HUD Frame
                        </p>
                      </div>
                    </div>
                    <span
                      className={`border px-2 py-0.5 font-mono text-[9px] font-bold uppercase tracking-widest ${
                        scanlineEnabled
                          ? "border-cyan-500 bg-[#00d4ff] text-[#05080f]"
                          : "border-cyan-500/70 bg-transparent text-cyan-800 dark:text-[#00d4ff]"
                      }`}
                    >
                      {scanlineEnabled ? "ON" : "OFF"}
                    </span>
                  </div>
                  <p className="border-t border-cyan-400/40 pt-3 text-xs text-slate-800 dark:border-cyan-900 dark:text-cyan-100/85">
                    Ultra-crisp CRT scanlines, precision HUD grid, and subtle cyan vignette for distraction-free reading.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const next = !scanlineEnabled; setFlavorTheme(next ? "scanline" : "original"); if (next) { setSnow((s) => ({ ...s, enabled: false })); setCyber((c) => ({ ...c, enabled: false })); setEmbers((e) => ({ ...e, enabled: false })); }
                  }}
                  className={`mt-5 w-full border-2 border-cyan-500 py-2 font-mono text-[11px] font-bold uppercase transition dark:border-[#00d4ff] ${
                    scanlineEnabled
                      ? "bg-[#00d4ff] text-[#05080f] hover:opacity-90"
                      : "bg-white/80 text-cyan-950 hover:bg-cyan-100 dark:bg-cyan-950/40 dark:text-[#00d4ff] dark:hover:bg-cyan-900/50"
                  }`}
                >
                  {scanlineEnabled ? "Disable" : "Enable"}
                </button>
              </div>
              {/* Circuit / PCB Trace Card */}
              <div
                className={`flex flex-col justify-between border-2 p-5 transition ${
                  pcbEnabled
                    ? "border-emerald-500 bg-emerald-500/5"
                    : "border-[#0f172a] bg-white dark:border-slate-700 dark:bg-[#111827]"
                }`}
              >
                <div>
                  <div className="mb-3 flex items-start justify-between gap-2">
                    <div>
                      <h3 className="font-mono text-xs font-bold uppercase text-[#0f172a] dark:text-white">
                        Circuit / PCB Trace
                      </h3>
                      <p className="font-mono text-[10px] text-slate-500 dark:text-slate-400">
                        Chamfered Hardware UI
                      </p>
                    </div>
                    <span
                      className={`border px-2 py-0.5 font-mono text-[10px] font-bold uppercase ${
                        pcbEnabled
                          ? "border-emerald-500 bg-emerald-500 text-black"
                          : "border-slate-300 text-slate-500 dark:border-slate-600 dark:text-slate-400"
                      }`}
                    >
                      {pcbEnabled ? "ON" : "OFF"}
                    </span>
                  </div>
                  <div
                    className="mb-3 h-16 w-full border border-emerald-500/40 bg-[#050c0a]"
                    style={{
                      backgroundImage:
                        "linear-gradient(to right, rgba(0,255,102,0.12) 1px, transparent 1px), linear-gradient(to bottom, rgba(0,255,102,0.12) 1px, transparent 1px), radial-gradient(circle at 12px 12px, rgba(0,212,255,0.45) 1.5px, transparent 1.5px)",
                      backgroundSize: "16px 16px, 16px 16px, 32px 32px",
                    }}
                  />
                  <p className="text-xs text-slate-600 dark:text-slate-300">
                    45° chamfered buttons, solder-trace hover glow, and motherboard via-dot grid.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const next = !pcbEnabled;
                    setFlavorTheme(next ? "pcb" : "original");
                    if (next) {
                      setSnow((s) => ({ ...s, enabled: false }));
                      setCyber((c) => ({ ...c, enabled: false }));
                      setEmbers((e) => ({ ...e, enabled: false }));
                    }
                  }}
                  className={`mt-5 w-full border-2 border-emerald-500 py-2 font-mono text-[11px] font-bold uppercase transition ${
                    pcbEnabled
                      ? "bg-emerald-500 text-black hover:bg-emerald-400"
                      : "text-emerald-600 hover:bg-emerald-500 hover:text-black dark:text-emerald-400"
                  }`}
                >
                  {pcbEnabled ? "Disable" : "Enable"}
                </button>
              </div>

              {/* Liquid Glass / Prism Card */}
              <div
                className={`flex flex-col justify-between border-2 p-5 transition ${
                  glassEnabled
                    ? "border-sky-400 bg-sky-500/5"
                    : "border-[#0f172a] bg-white dark:border-slate-700 dark:bg-[#111827]"
                }`}
              >
                <div>
                  <div className="mb-3 flex items-start justify-between gap-2">
                    <div>
                      <h3 className="font-mono text-xs font-bold uppercase text-[#0f172a] dark:text-white">
                        Liquid Glass / Prism
                      </h3>
                      <p className="font-mono text-[10px] text-slate-500 dark:text-slate-400">
                        Frosted Sheen Sweep
                      </p>
                    </div>
                    <span
                      className={`border px-2 py-0.5 font-mono text-[10px] font-bold uppercase ${
                        glassEnabled
                          ? "border-sky-400 bg-sky-400 text-black"
                          : "border-slate-300 text-slate-500 dark:border-slate-600 dark:text-slate-400"
                      }`}
                    >
                      {glassEnabled ? "ON" : "OFF"}
                    </span>
                  </div>
                  <div
                    className="mb-3 h-16 w-full border border-sky-400/40 bg-[#060913]"
                    style={{
                      backgroundImage:
                        "radial-gradient(circle at 20% 30%, rgba(56,189,248,0.35), transparent 55%), radial-gradient(circle at 80% 70%, rgba(168,85,247,0.35), transparent 55%)",
                    }}
                  />
                  <p className="text-xs text-slate-600 dark:text-slate-300">
                    Frosted glass cards with diagonal specular light sweep across buttons on hover.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const next = !glassEnabled;
                    setFlavorTheme(next ? "glass" : "original");
                    if (next) {
                      setSnow((s) => ({ ...s, enabled: false }));
                      setCyber((c) => ({ ...c, enabled: false }));
                      setEmbers((e) => ({ ...e, enabled: false }));
                    }
                  }}
                  className={`mt-5 w-full border-2 border-sky-400 py-2 font-mono text-[11px] font-bold uppercase transition ${
                    glassEnabled
                      ? "bg-sky-400 text-black hover:bg-sky-300"
                      : "text-sky-600 hover:bg-sky-400 hover:text-black dark:text-sky-400"
                  }`}
                >
                  {glassEnabled ? "Disable" : "Enable"}
                </button>
              </div>

              {/* Kinetic Blueprint / CAD Card */}
              <div
                className={`flex flex-col justify-between border-2 p-5 transition ${
                  cadEnabled
                    ? "border-blue-500 bg-blue-500/5"
                    : "border-[#0f172a] bg-white dark:border-slate-700 dark:bg-[#111827]"
                }`}
              >
                <div>
                  <div className="mb-3 flex items-start justify-between gap-2">
                    <div>
                      <h3 className="font-mono text-xs font-bold uppercase text-[#0f172a] dark:text-white">
                        Kinetic Blueprint / CAD
                      </h3>
                      <p className="font-mono text-[10px] text-slate-500 dark:text-slate-400">
                        Dot-Matrix + Snap Shadow
                      </p>
                    </div>
                    <span
                      className={`border px-2 py-0.5 font-mono text-[10px] font-bold uppercase ${
                        cadEnabled
                          ? "border-blue-500 bg-blue-500 text-white"
                          : "border-slate-300 text-slate-500 dark:border-slate-600 dark:text-slate-400"
                      }`}
                    >
                      {cadEnabled ? "ON" : "OFF"}
                    </span>
                  </div>
                  <div
                    className="mb-3 h-16 w-full border border-blue-500/40 bg-[#061224]"
                    style={{
                      backgroundImage:
                        "radial-gradient(rgba(96,165,250,0.45) 1px, transparent 1px), linear-gradient(to right, rgba(59,130,246,0.12) 1px, transparent 1px)",
                      backgroundSize: "10px 10px, 28px 28px",
                    }}
                  />
                  <p className="text-xs text-slate-600 dark:text-slate-300">
                    Architectural dot-matrix canvas with crisp drafting offset shadows on buttons.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const next = !cadEnabled;
                    setFlavorTheme(next ? "cad" : "original");
                    if (next) {
                      setSnow((s) => ({ ...s, enabled: false }));
                      setCyber((c) => ({ ...c, enabled: false }));
                      setEmbers((e) => ({ ...e, enabled: false }));
                    }
                  }}
                  className={`mt-5 w-full border-2 border-blue-500 py-2 font-mono text-[11px] font-bold uppercase transition ${
                    cadEnabled
                      ? "bg-blue-500 text-white hover:bg-blue-400"
                      : "text-blue-600 hover:bg-blue-500 hover:text-white dark:text-blue-400"
                  }`}
                >
                  {cadEnabled ? "Disable" : "Enable"}
                </button>
              </div>

              {/* Magma / Forged Steel Card */}
              <div
                className={`flex flex-col justify-between border-2 p-5 transition ${
                  forgeEnabled
                    ? "border-[#ff4d00] bg-[#ff4d00]/5"
                    : "border-[#0f172a] bg-white dark:border-slate-700 dark:bg-[#111827]"
                }`}
              >
                <div>
                  <div className="mb-3 flex items-start justify-between gap-2">
                    <div>
                      <h3 className="font-mono text-xs font-bold uppercase text-[#0f172a] dark:text-white">
                        Magma / Forged Steel
                      </h3>
                      <p className="font-mono text-[10px] text-slate-500 dark:text-slate-400">
                        Brushed Metal + Glow Seam
                      </p>
                    </div>
                    <span
                      className={`border px-2 py-0.5 font-mono text-[10px] font-bold uppercase ${
                        forgeEnabled
                          ? "border-[#ff4d00] bg-[#ff4d00] text-white"
                          : "border-slate-300 text-slate-500 dark:border-slate-600 dark:text-slate-400"
                      }`}
                    >
                      {forgeEnabled ? "ON" : "OFF"}
                    </span>
                  </div>
                  <div
                    className="mb-3 h-16 w-full border-b-2 border-[#ff4d00] bg-[#0d0a09]"
                    style={{
                      backgroundImage:
                        "radial-gradient(circle at 50% 100%, rgba(255,77,0,0.45), transparent 65%), repeating-linear-gradient(90deg, rgba(255,255,255,0.04) 0px, rgba(255,255,255,0.04) 1px, transparent 1px, transparent 4px)",
                    }}
                  />
                  <p className="text-xs text-slate-600 dark:text-slate-300">
                    Brushed dark matte steel surface with a heated bottom ember seam on buttons.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const next = !forgeEnabled;
                    setFlavorTheme(next ? "forge" : "original");
                    if (next) {
                      setSnow((s) => ({ ...s, enabled: false }));
                      setCyber((c) => ({ ...c, enabled: false }));
                      setEmbers((e) => ({ ...e, enabled: false }));
                    }
                  }}
                  className={`mt-5 w-full border-2 border-[#ff4d00] py-2 font-mono text-[11px] font-bold uppercase transition ${
                    forgeEnabled
                      ? "bg-[#ff4d00] text-white hover:bg-[#e04400]"
                      : "text-[#ff4d00] hover:bg-[#ff4d00] hover:text-white"
                  }`}
                >
                  {forgeEnabled ? "Disable" : "Enable"}
                </button>
              </div>
            </div>
          </section>
          {/* 03 / Seasonal Auto-Schedule (optional date override) */}
          <section className="space-y-4">
            <div className="flex flex-wrap items-end justify-between gap-2 border-b-2 border-[#0f172a] pb-2 dark:border-slate-700">
              <h2 className="font-mono text-xs font-bold uppercase tracking-[0.2em] text-[#0f172a] dark:text-white">
                <span className="mr-1.5 text-[#ff4d00]">03 /</span>
                Seasonal Auto-Schedule
              </h2>
              <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Status: {schedule.enabled && schedule.startDate && schedule.endDate && new Date().toISOString().slice(0, 10) >= schedule.startDate && new Date().toISOString().slice(0, 10) <= schedule.endDate ? `Live (${schedule.flavor} + color)` : schedule.enabled ? "Scheduled" : "Manual"}
              </span>
            </div>

            <div className="grid gap-4 border-2 border-[#0f172a] bg-white p-5 sm:grid-cols-2 lg:grid-cols-4 dark:border-slate-700 dark:bg-[#111827]">
              <label className="flex cursor-pointer items-center gap-2.5 font-mono text-xs font-bold uppercase text-[#0f172a] dark:text-white">
                <input
                  type="checkbox"
                  checked={schedule.enabled}
                  onChange={(e) =>
                    setSchedule((s) => ({ ...s, enabled: e.target.checked }))
                  }
                  className="h-4 w-4 accent-[#ff4d00]"
                />
                Enable Date Rule
              </label>

              <div>
                <label className="mb-1 block font-mono text-[10px] font-bold uppercase text-slate-500 dark:text-slate-400">
                  Flavor
                </label>
                <select
                  value={schedule.flavor}
                  onChange={(e) => {
                    const nextFlavor = e.target.value as typeof schedule.flavor;
                    const preset = getPresetDatesForFlavor(nextFlavor);
                    setSchedule((s) => ({
                      ...s,
                      flavor: nextFlavor,
                      startDate: preset.startDate,
                      endDate: preset.endDate,
                    }));
                  }}
                  className="w-full border-2 border-[#0f172a] bg-white px-2.5 py-1.5 font-mono text-xs text-[#0f172a] dark:border-slate-600 dark:bg-[#0b1120] dark:text-white"
                >
                  <option value="snow">Winter / Snow</option>
                  <option value="cyber">Cyber Rain</option>
                  <option value="embers">Embers / Launch</option>
                  <option value="eid-fitr">Meethi Eid</option>
                  <option value="eid-adha">Bakra Eid</option>
                  <option value="scanline">Tactical Scanline</option>
                  <option value="pcb">Circuit / PCB Trace</option>
                  <option value="glass">Liquid Glass / Prism</option>
                  <option value="cad">Kinetic Blueprint / CAD</option>
                  <option value="forge">Magma / Forged Steel</option>
                </select>
              </div>

              <div>
                <label className="mb-1 block font-mono text-[10px] font-bold uppercase text-slate-500 dark:text-slate-400">
                  Start Date
                </label>
                <input
                  type="date"
                  value={schedule.startDate}
                  onChange={(e) =>
                    setSchedule((s) => ({ ...s, startDate: e.target.value }))
                  }
                  className="w-full border-2 border-[#0f172a] bg-white px-2.5 py-1.5 font-mono text-xs text-[#0f172a] dark:border-slate-600 dark:bg-[#0b1120] dark:text-white"
                />
              </div>

              <div>
                <label className="mb-1 block font-mono text-[10px] font-bold uppercase text-slate-500 dark:text-slate-400">
                  End Date
                </label>
                <input
                  type="date"
                  value={schedule.endDate}
                  onChange={(e) =>
                    setSchedule((s) => ({ ...s, endDate: e.target.value }))
                  }
                  className="w-full border-2 border-[#0f172a] bg-white px-2.5 py-1.5 font-mono text-xs text-[#0f172a] dark:border-slate-600 dark:bg-[#0b1120] dark:text-white"
                />
              </div>
            </div>
          </section>

          {/* Inline Save Bar (normal page flow, never sticky) */}
          <div className="flex flex-col gap-3 border-2 border-[#0f172a] bg-white p-4 sm:flex-row sm:items-center sm:justify-between dark:border-slate-700 dark:bg-[#111827]">
            <p className="font-mono text-[11px] uppercase tracking-wider text-slate-600 dark:text-slate-300">
              Color:{" "}
              <span className="font-bold text-[#0f172a] dark:text-white">
                {schedule.enabled &&
                schedule.startDate &&
                schedule.endDate &&
                new Date().toISOString().slice(0, 10) >= schedule.startDate &&
                new Date().toISOString().slice(0, 10) <= schedule.endDate
                  ? `${(COLOR_THEMES.find((t) => t.id === (FLAVOR_COLOR_MAP[schedule.flavor] ?? schedule.flavor)) ?? activeColor).name} (Auto)`
                  : activeColor.name}
              </span>{" "}
              <span className="mx-1.5 text-slate-400">|</span> Flavor:{" "}
              <span className="font-bold text-[#0f172a] dark:text-white">
                {schedule.enabled &&
                schedule.startDate &&
                schedule.endDate &&
                new Date().toISOString().slice(0, 10) >= schedule.startDate &&
                new Date().toISOString().slice(0, 10) <= schedule.endDate
                  ? `${schedule.flavor} (Auto)`
                  : activeEffects.length > 0
                  ? activeEffects[0]
                  : "None"}
              </span>
            </p>
            
                  <button
                    type="button"
                    onClick={handleResetDefault}
                    className="border-2 border-[#0f172a] bg-transparent px-4 py-2 font-mono text-xs font-bold uppercase tracking-wider text-[#0f172a] transition hover:bg-[#0f172a] hover:text-white dark:border-slate-500 dark:text-slate-200 dark:hover:bg-slate-700"
                  >
                    Reset to Default
                  </button>
                  <button
              type="submit"
              disabled={saving || loading}
              className="inline-flex items-center justify-center gap-2 border-2 border-[#0f172a] bg-[#ff4d00] px-5 py-2.5 font-mono text-xs font-bold uppercase text-white transition hover:bg-[#0f172a] disabled:opacity-50 dark:border-slate-600"
            >
              <Save className="h-4 w-4" />
              {saving ? "Saving..." : "Save Flavor Settings"}
            </button>
          </div>
        </div>
      )}
    </form>
  );
}