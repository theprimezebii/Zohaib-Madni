"use client";

import { useEffect, useRef, useState } from "react";

type RadarState = "LOCKED" | "SCANNING" | "BROKEN";

export function HeroStatusPanel() {
  const dialRef = useRef<HTMLDivElement>(null);
  const rafRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number>(0);
  const [sweepDeg, setSweepDeg] = useState(0);
  const [bearing, setBearing] = useState(227);
  const [rangeNorm, setRangeNorm] = useState(0.68); // 0.18..0.88 of radar radius
  const [pingPulse, setPingPulse] = useState(0); // 0..1 echo fade when beam hits target
  const [radarState, setRadarState] = useState<RadarState>("LOCKED");
  const [scanProgress, setScanProgress] = useState(0);
  const [recoverIn, setRecoverIn] = useState(0);

  const stateRef = useRef<RadarState>("LOCKED");
  const bearingRef = useRef(227);
  const hoverRef = useRef(false);
  const scanStartRef = useRef(0);
  const recoverTimerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    stateRef.current = radarState;
  }, [radarState]);

  useEffect(() => {
    bearingRef.current = bearing;
  }, [bearing]);

  // Global mouse bearing + real radial distance tracker
  useEffect(() => {
    const handleMove = (e: MouseEvent) => {
      if (!dialRef.current || stateRef.current === "BROKEN") return;
      const rect = dialRef.current.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = e.clientX - cx;
      const dy = e.clientY - cy;

      const angle = (Math.atan2(dy, dx) * 180) / Math.PI + 90;
      setBearing(Math.round((angle + 360) % 360));

      // Map screen distance (0..650px) smoothly onto radar radius (0.20..0.86)
      const dist = Math.hypot(dx, dy);
      const norm = Math.max(0.2, Math.min(0.86, dist / 650));
      setRangeNorm(Number(norm.toFixed(3)));
    };

    window.addEventListener("mousemove", handleMove, { passive: true });
    return () => window.removeEventListener("mousemove", handleMove);
  }, []);

  const triggerBreak = () => {
    stateRef.current = "BROKEN";
    setRadarState("BROKEN");
    setScanProgress(100);
    setRecoverIn(3);

    if (recoverTimerRef.current) clearInterval(recoverTimerRef.current);
    let left = 3;
    recoverTimerRef.current = setInterval(() => {
      left -= 1;
      setRecoverIn(left);
      if (left <= 0) {
        if (recoverTimerRef.current) clearInterval(recoverTimerRef.current);
        setScanProgress(0);
        stateRef.current = "LOCKED";
        setRadarState("LOCKED");
        if (hoverRef.current) {
          scanStartRef.current = performance.now();
          stateRef.current = "SCANNING";
          setRadarState("SCANNING");
        }
      }
    }, 1000);
  };

  // Smooth 60fps sonar engine
  useEffect(() => {
    let angle = 0;
    let echo = 0;
    lastTimeRef.current = performance.now();

    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - lastTimeRef.current) / 1000);
      lastTimeRef.current = now;

      const st = stateRef.current;

      if (st !== "BROKEN") {
        // Sweep speed: smooth 85 deg/s idle, ramps up to 310 deg/s while scanning
        const speed = st === "SCANNING" ? 310 : 85;
        const prevAngle = angle;
        angle = (angle + speed * dt) % 360;
        setSweepDeg(Number(angle.toFixed(2)));

        // Detect when the sweep beam crosses the mouse bearing
        const target = bearingRef.current;
        const crossed =
          prevAngle <= angle
            ? target >= prevAngle && target <= angle
            : target >= prevAngle || target <= angle;

        if (crossed) {
          echo = 1;
        } else {
          echo = Math.max(0, echo - dt * 1.4);
        }
        setPingPulse(Number(echo.toFixed(3)));

        // 5-second hover scan lock progress
        if (st === "SCANNING") {
          const elapsed = now - scanStartRef.current;
          const pct = Math.min(100, Math.round((elapsed / 5000) * 100));
          setScanProgress(pct);
          if (elapsed >= 5000) {
            triggerBreak();
          }
        }
      }

      rafRef.current = requestAnimationFrame(loop);
    };

    rafRef.current = requestAnimationFrame(loop);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      if (recoverTimerRef.current) clearInterval(recoverTimerRef.current);
    };
  }, []);

  const handleEnter = () => {
    hoverRef.current = true;
    if (stateRef.current === "LOCKED") {
      scanStartRef.current = performance.now();
      stateRef.current = "SCANNING";
      setRadarState("SCANNING");
    }
  };

  const handleLeave = () => {
    hoverRef.current = false;
    if (stateRef.current === "SCANNING") {
      stateRef.current = "LOCKED";
      setRadarState("LOCKED");
      setScanProgress(0);
    }
  };

  const isScanning = radarState === "SCANNING";
  const isBroken = radarState === "BROKEN";

  // Geometry (rounded with .toFixed(2) for hydration safety)
  const rad = (bearing * Math.PI) / 180;
  const targetR = 70 * rangeNorm;
  const blipX = Number((80 + targetR * Math.sin(rad)).toFixed(2));
  const blipY = Number((80 - targetR * Math.cos(rad)).toFixed(2));

  // Trailing 48-degree sweep cone path
  const leadRad = (sweepDeg * Math.PI) / 180;
  const trailRad = ((sweepDeg - 48) * Math.PI) / 180;
  const leadX = Number((80 + 70 * Math.sin(leadRad)).toFixed(2));
  const leadY = Number((80 - 70 * Math.cos(leadRad)).toFixed(2));
  const trailX = Number((80 + 70 * Math.sin(trailRad)).toFixed(2));
  const trailY = Number((80 - 70 * Math.cos(trailRad)).toFixed(2));

  const accent = isBroken ? "#ef4444" : "var(--zolf-accent)";
  const bracketGap = isScanning ? Math.max(5, 13 - (scanProgress / 100) * 7) : 11;
  const echoRadius = Number((4 + (1 - pingPulse) * 16).toFixed(2));

  return (
    <div
      onMouseEnter={handleEnter}
      onMouseLeave={handleLeave}
      className={`group flex h-full select-none flex-col justify-between border-2 bg-[#0f172a] p-5 text-white transition-all duration-200 ${
        isBroken
          ? "border-red-500 shadow-[6px_6px_0_#ef4444]"
          : isScanning
            ? "border-[var(--zolf-accent)] shadow-[6px_6px_0_var(--zolf-accent)]"
            : "border-[#0f172a] hover:border-slate-700"
      }`}
    >
      {/* Top Bar */}
      <div className="flex items-center justify-between font-mono text-[10px] font-bold uppercase tracking-widest">
        <span className="flex items-center gap-2">
          <span
            className={`h-1.5 w-1.5 rounded-full ${
              isBroken
                ? "bg-red-500"
                : isScanning
                  ? "bg-[var(--zolf-accent)] animate-ping"
                  : "bg-emerald-400"
            }`}
          />
          <span className={isBroken ? "text-red-400" : "text-[var(--zolf-accent)]"}>
            ZOLF // TRACKER
          </span>
        </span>
        <span className="tabular-nums text-slate-400">AZM {isBroken ? "---Â°" : `${String(Math.round(sweepDeg)).padStart(3, "0")}Â°`}</span>
      </div>

      {/* Sonar Dial */}
      <div className="my-4 flex items-center justify-center">
        <div
          ref={dialRef}
          className={`relative h-48 w-48 transition-transform duration-150 ${
            isBroken ? "translate-x-[1px] scale-95 opacity-80" : ""
          }`}
        >
          <svg viewBox="0 0 160 160" className="h-full w-full overflow-visible" aria-hidden="true">
            <defs>
              <radialGradient id="sonarConeGrad" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor={accent} stopOpacity="0.45" />
                <stop offset="100%" stopColor={accent} stopOpacity="0.06" />
              </radialGradient>
            </defs>

            {/* Crosshair axes */}
            <line x1="80" y1="10" x2="80" y2="150" stroke="#1e293b" strokeWidth="0.75" />
            <line x1="10" y1="80" x2="150" y2="80" stroke="#1e293b" strokeWidth="0.75" />

            {/* Concentric range rings */}
            <circle cx="80" cy="80" r="70" fill="none" stroke="#1e293b" strokeWidth="1.25" />
            <circle cx="80" cy="80" r="52" fill="none" stroke="#1e293b" strokeWidth="0.75" strokeDasharray="2 3" />
            <circle cx="80" cy="80" r="34" fill="none" stroke="#1e293b" strokeWidth="0.75" />
            <circle cx="80" cy="80" r="16" fill="none" stroke="#1e293b" strokeWidth="0.75" />

            {/* Expanding scan pulse ring while hovering */}
            {isScanning && (
              <circle
                cx="80"
                cy="80"
                r={Number((14 + ((scanProgress * 1.8) % 56)).toFixed(2))}
                fill="none"
                stroke="var(--zolf-accent)"
                strokeWidth="1"
                opacity={Number((1 - ((scanProgress * 1.8) % 56) / 56).toFixed(2))}
              />
            )}

            {/* Degree ticks */}
            {Array.from({ length: 36 }).map((_, i) => {
              const a = (i * 10 * Math.PI) / 180;
              const isMajor = i % 9 === 0;
              const isMid = i % 3 === 0;
              const r1 = isMajor ? 61 : isMid ? 64 : 67;
              return (
                <line
                  key={i}
                  x1={Number((80 + r1 * Math.sin(a)).toFixed(2))}
                  y1={Number((80 - r1 * Math.cos(a)).toFixed(2))}
                  x2={Number((80 + 70 * Math.sin(a)).toFixed(2))}
                  y2={Number((80 - 70 * Math.cos(a)).toFixed(2))}
                  stroke={isBroken ? "#7f1d1d" : isMajor ? "#94a3b8" : "#334155"}
                  strokeWidth={isMajor ? 1.5 : 0.75}
                />
              );
            })}

            {/* Live rotating sonar sweep cone + leading edge */}
            {!isBroken && (
              <g>
                <path
                  d={`M80,80 L${trailX},${trailY} A70,70 0 0,1 ${leadX},${leadY} Z`}
                  fill="url(#sonarConeGrad)"
                />
                <line
                  x1="80"
                  y1="80"
                  x2={leadX}
                  y2={leadY}
                  stroke="var(--zolf-accent)"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </g>
            )}

            {/* Mouse target blip + echo ripple + locking brackets */}
            {!isBroken && (
              <g>
                <line
                  x1="80"
                  y1="80"
                  x2={blipX}
                  y2={blipY}
                  stroke="var(--zolf-accent)"
                  strokeWidth="0.75"
                  strokeDasharray="2 3"
                  opacity="0.45"
                />

                {/* Sonar echo ring expands when the beam crosses the blip */}
                {pingPulse > 0.02 && (
                  <circle
                    cx={blipX}
                    cy={blipY}
                    r={echoRadius}
                    fill="none"
                    stroke="var(--zolf-accent)"
                    strokeWidth="1.25"
                    opacity={pingPulse}
                  />
                )}

                {/* Target locking brackets (tighten as 5s scan hits 100%) */}
                <path
                  d={`M${(blipX - bracketGap).toFixed(2)},${(blipY - bracketGap + 4).toFixed(2)} V${(blipY - bracketGap).toFixed(2)} H${(blipX - bracketGap + 4).toFixed(2)}`}
                  fill="none"
                  stroke={isScanning ? "var(--zolf-accent)" : "#94a3b8"}
                  strokeWidth="1.25"
                />
                <path
                  d={`M${(blipX + bracketGap - 4).toFixed(2)},${(blipY - bracketGap).toFixed(2)} H${(blipX + bracketGap).toFixed(2)} V${(blipY - bracketGap + 4).toFixed(2)}`}
                  fill="none"
                  stroke={isScanning ? "var(--zolf-accent)" : "#94a3b8"}
                  strokeWidth="1.25"
                />
                <path
                  d={`M${(blipX - bracketGap).toFixed(2)},${(blipY + bracketGap - 4).toFixed(2)} V${(blipY + bracketGap).toFixed(2)} H${(blipX - bracketGap + 4).toFixed(2)}`}
                  fill="none"
                  stroke={isScanning ? "var(--zolf-accent)" : "#94a3b8"}
                  strokeWidth="1.25"
                />
                <path
                  d={`M${(blipX + bracketGap - 4).toFixed(2)},${(blipY + bracketGap).toFixed(2)} H${(blipX + bracketGap).toFixed(2)} V${(blipY + bracketGap - 4).toFixed(2)}`}
                  fill="none"
                  stroke={isScanning ? "var(--zolf-accent)" : "#94a3b8"}
                  strokeWidth="1.25"
                />

                {/* Core target dot */}
                <circle
                  cx={blipX}
                  cy={blipY}
                  r={Number((3 + pingPulse * 2).toFixed(2))}
                  fill={pingPulse > 0.3 ? "#ffffff" : "var(--zolf-accent)"}
                />
              </g>
            )}

            {/* Center hub */}
            <circle cx="80" cy="80" r="3.5" fill={accent} />

            {/* Cardinal labels */}
            <text x="80" y="5" textAnchor="middle" className="fill-slate-500 font-mono text-[7px]">000</text>
            <text x="157" y="82.5" textAnchor="middle" className="fill-slate-500 font-mono text-[7px]">090</text>
            <text x="80" y="159" textAnchor="middle" className="fill-slate-500 font-mono text-[7px]">180</text>
            <text x="3" y="82.5" textAnchor="middle" className="fill-slate-500 font-mono text-[7px]">270</text>
          </svg>

          {/* Clean break overlay */}
          {isBroken && (
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center border border-red-500/40 bg-[#0f172a]/85 font-mono text-[10px] font-bold uppercase tracking-widest text-red-400">
              <span>SIGNAL BREAK</span>
              <span className="mt-1 tabular-nums text-[9px] text-slate-300">
                RE-LOCK IN 0{recoverIn}S
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Live 5s Lock Bar */}
      <div className="mb-3 h-[3px] w-full overflow-hidden bg-slate-800">
        <div
          className={`h-full transition-[width] duration-75 ${
            isBroken ? "bg-red-500" : "bg-[var(--zolf-accent)]"
          }`}
          style={{ width: `${scanProgress}%` }}
        />
      </div>

      {/* Telemetry Footer */}
      <div className="grid grid-cols-3 gap-2 border-t border-slate-800 pt-3 font-mono text-[10px]">
        <div>
          <p className="text-slate-500">BEARING</p>
          <p className="mt-0.5 tabular-nums font-bold text-white">
            {isBroken ? "---Â°" : `${String(bearing).padStart(3, "0")}Â°`}
          </p>
        </div>
        <div>
          <p className="text-slate-500">STATUS</p>
          <p
            className={`mt-0.5 tabular-nums font-bold ${
              isBroken
                ? "text-red-400"
                : isScanning
                  ? "text-[var(--zolf-accent)]"
                  : "text-emerald-400"
            }`}
          >
            {isBroken ? "LOST" : isScanning ? `LOCK ${scanProgress}%` : "LOCKED"}
          </p>
        </div>
        <div className="text-right">
          <p className="text-slate-500">RNG</p>
          <p className="mt-0.5 tabular-nums font-bold text-white">
            {isBroken ? "--.--" : `${(rangeNorm * 10).toFixed(2)}m`}
          </p>
        </div>
      </div>
    </div>
  );
}
