"use client";

import { useEffect, useRef, useState } from "react";

type Bolt = {
  id: number;
  x: number;
  y: number;
  paths: { main: string; forks: string[] };
};

type Pulse = {
  id: number;
  x: number;
  y: number;
};

function generateLightningPaths(): { main: string; forks: string[] } {
  const seg = (x: number, y: number, dx: number, dy: number, jitter: number, steps: number) => {
    let d = `M${x.toFixed(1)},${y.toFixed(1)}`;
    let cx = x;
    let cy = y;
    const pts: Array<[number, number]> = [[cx, cy]];
    for (let i = 1; i <= steps; i++) {
      const t = i / steps;
      cx = x + dx * t + (i === steps ? 0 : (Math.random() - 0.5) * jitter);
      cy = y + dy * t + (i === steps ? 0 : (Math.random() - 0.5) * jitter);
      d += ` L${cx.toFixed(1)},${cy.toFixed(1)}`;
      pts.push([cx, cy]);
    }
    return { d, pts };
  };

  const startX = 110 + (Math.random() - 0.5) * 70;
  const mainBolt = seg(startX, 0, 110 - startX, 110, 28, 7);
  const f1 = seg(110, 110, (Math.random() > 0.5 ? 1 : -1) * 76, 60, 22, 5);
  const f2 = seg(110, 110, (Math.random() > 0.5 ? -1 : 1) * 70, 48, 20, 4);
  const mid = mainBolt.pts[Math.floor(mainBolt.pts.length / 2)];
  const f3 = seg(mid[0], mid[1], (Math.random() > 0.5 ? 1 : -1) * 54, 42, 16, 3);
  return { main: mainBolt.d, forks: [f1.d, f2.d, f3.d] };
}

export function DoomsdayBackdrop() {
  const [active, setActive] = useState(false);
  const [bolts, setBolts] = useState<Bolt[]>([]);
  const [pulses, setPulses] = useState<Pulse[]>([]);
  const [flash, setFlash] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const sync = () => {
      const isMarvel = document.documentElement.getAttribute("data-flavor") === "marvel";
      setActive(isMarvel);
      if (isMarvel) {
        document.documentElement.classList.add("dark");
      }
    };
    sync();

    const observer = new MutationObserver(sync);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-flavor"],
    });
    return () => observer.disconnect();
  }, []);

  // Live animated background canvas: Dr. Doom emerald embers + multiverse ash (like snow, built for Doomsday)
  useEffect(() => {
    if (!active) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animId = 0;
    let w = (canvas.width = window.innerWidth);
    let h = (canvas.height = window.innerHeight);

    const onResize = () => {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
    };
    window.addEventListener("resize", onResize);

    const count = Math.min(85, Math.floor((w * h) / 18000));
    const particles = Array.from({ length: count }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      r: 0.9 + Math.random() * 2.2,
      vy: -(0.25 + Math.random() * 0.85), // rising embers / ash
      vx: (Math.random() - 0.5) * 0.45,
      alpha: 0.25 + Math.random() * 0.65,
      hue: Math.random() > 0.22 ? "16, 185, 129" : Math.random() > 0.5 ? "56, 189, 248" : "168, 85, 247",
      drift: Math.random() * Math.PI * 2,
    }));

    let tick = 0;
    const render = () => {
      tick += 0.012;
      ctx.clearRect(0, 0, w, h);

      // Slow breathing Latverian emerald rift mist at top center
      const riftX = w * 0.5 + Math.sin(tick * 0.6) * w * 0.06;
      const rift = ctx.createRadialGradient(riftX, -h * 0.08, 20, riftX, h * 0.12, w * 0.48);
      rift.addColorStop(0, "rgba(16, 185, 129, 0.20)");
      rift.addColorStop(0.45, "rgba(5, 150, 105, 0.08)");
      rift.addColorStop(1, "rgba(2, 5, 4, 0)");
      ctx.fillStyle = rift;
      ctx.fillRect(0, 0, w, h);

      // Floating Doomsday embers (emerald majority + rare Thor cyan & Vibranium purple)
      for (const p of particles) {
        p.x += p.vx + Math.sin(tick + p.drift) * 0.28;
        p.y += p.vy;

        if (p.y < -10) {
          p.y = h + 10;
          p.x = Math.random() * w;
        }
        if (p.x < -10) p.x = w + 10;
        if (p.x > w + 10) p.x = -10;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${p.hue}, ${p.alpha})`;
        ctx.shadowBlur = 10;
        ctx.shadowColor = `rgba(${p.hue}, 0.85)`;
        ctx.fill();
      }
      ctx.shadowBlur = 0;

      animId = requestAnimationFrame(render);
    };

    render();
    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", onResize);
    };
  }, [active]);

  // Ambient distant Thor sky flash every ~7-11s
  useEffect(() => {
    if (!active) return;
    let timer: number;
    const schedule = () => {
      timer = window.setTimeout(() => {
        setFlash(true);
        window.setTimeout(() => setFlash(false), 75);
        schedule();
      }, 7000 + Math.random() * 4500);
    };
    schedule();
    return () => window.clearTimeout(timer);
  }, [active]);

  // Click FX: Thor plasma lightning + Black Panther vibranium kinetic ripple
  useEffect(() => {
    if (!active) return;
    const handleClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target?.closest("button, a, [role='button']")) return;
      const id = Date.now() + Math.random();

      setBolts((prev) => [...prev.slice(-3), { id, x: e.clientX, y: e.clientY, paths: generateLightningPaths() }]);
      setPulses((prev) => [...prev.slice(-3), { id, x: e.clientX, y: e.clientY }]);
      setFlash(true);
      window.setTimeout(() => setFlash(false), 80);
      window.setTimeout(() => {
        setBolts((prev) => prev.filter((b) => b.id !== id));
        setPulses((prev) => prev.filter((p) => p.id !== id));
      }, 520);
    };
    document.addEventListener("click", handleClick, true);
    return () => document.removeEventListener("click", handleClick, true);
  }, [active]);

  if (!active) return null;

  return (
    <>
      {/* Full-screen animated canvas: emerald rift + rising Doomsday embers */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0"
      />

      {/* Captain America tactical blue metallic sweep along top edge */}
      <div
        aria-hidden="true"
        className="doom-top-sweep pointer-events-none fixed inset-x-0 top-0 z-40 h-[2px]"
      />

      {/* Ambient & click lightning flash */}
      {flash && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-40 bg-emerald-400/5 mix-blend-screen"
        />
      )}

      {/* Tobey Spider-Man crisp corner web accents */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-10 overflow-hidden select-none">
        <svg viewBox="0 0 320 260" className="absolute left-0 top-0 h-[230px] w-[280px] opacity-22" fill="none" stroke="#e2e8f0" strokeWidth="1">
          <line x1="0" y1="0" x2="310" y2="22" />
          <line x1="0" y1="0" x2="275" y2="108" />
          <line x1="0" y1="0" x2="205" y2="185" />
          <line x1="0" y1="0" x2="115" y2="235" />
          <line x1="0" y1="0" x2="22" y2="255" />
          <path d="M68,5 Q60,28 52,46 Q35,58 16,64" />
          <path d="M138,10 Q124,54 104,88 Q76,112 42,126" />
          <path d="M212,16 Q190,76 158,128 Q116,164 66,184" />
          <path d="M286,21 Q254,98 208,162 Q154,208 90,232" />
        </svg>
      </div>

      {/* Black Panther Vibranium Kinetic Pulse Rings on click */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-40 overflow-hidden">
        {pulses.map((p) => (
          <div
            key={p.id}
            className="doom-vibranium-pulse fixed rounded-full border-2 border-purple-400/80"
            style={{ left: p.x - 40, top: p.y - 40, width: 80, height: 80 }}
          />
        ))}
      </div>

      {/* Thor Multi-Forked Plasma Lightning on click */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-50 overflow-hidden">
        {bolts.map((bolt) => (
          <div
            key={bolt.id}
            className="doom-thunder-burst fixed"
            style={{ left: bolt.x - 110, top: bolt.y - 110, width: 220, height: 220 }}
          >
            <svg viewBox="0 0 220 220" className="h-full w-full overflow-visible" fill="none">
              <path d={bolt.paths.main} stroke="#10b981" strokeWidth="8" strokeOpacity="0.45" strokeLinecap="round" strokeLinejoin="round" />
              <path d={bolt.paths.main} stroke="#38bdf8" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
              <path d={bolt.paths.main} stroke="#ffffff" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              {bolt.paths.forks.map((fd, i) => (
                <g key={i}>
                  <path d={fd} stroke="#38bdf8" strokeWidth="2.8" strokeOpacity="0.55" strokeLinecap="round" strokeLinejoin="round" />
                  <path d={fd} stroke="#e0f2fe" strokeWidth="1.1" strokeLinecap="round" strokeLinejoin="round" />
                </g>
              ))}
              <circle cx="110" cy="110" r="16" fill="rgba(52, 211, 153, 0.35)" />
              <circle cx="110" cy="110" r="5" fill="#ffffff" />
            </svg>
          </div>
        ))}
      </div>
    </>
  );
}