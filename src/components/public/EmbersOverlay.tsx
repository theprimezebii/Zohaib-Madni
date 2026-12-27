"use client";

import { useEffect, useRef } from "react";

export interface EmbersConfig {
  enabled?: boolean;
  count?: number;
  speed?: number;
}

interface Ember {
  x: number;
  y: number;
  radius: number;
  depth: number; // 0.5 (far) to 1.0 (near)
  baseSpeed: number;
  swayAmp: number;
  swayFreq: number;
  phase: number;
  flickerSpeed: number;
  life: number;
  maxLife: number;
  hue: "orange" | "amber" | "gold";
}

function createEmber(width: number, height: number, randomY: boolean): Ember {
  const depth = 0.5 + Math.random() * 0.5;
  const maxLife = 180 + Math.random() * 260;
  const r = Math.random();
  return {
    x: Math.random() * width,
    y: randomY ? Math.random() * height : height + 10 + Math.random() * 80,
    radius: (1.1 + Math.random() * 2.1) * depth,
    depth,
    baseSpeed: (0.45 + Math.random() * 1.15) * depth,
    swayAmp: 0.35 + Math.random() * 0.9,
    swayFreq: 0.008 + Math.random() * 0.014,
    phase: Math.random() * Math.PI * 2,
    flickerSpeed: 0.04 + Math.random() * 0.08,
    life: randomY ? Math.random() * maxLife : 0,
    maxLife,
    hue: r > 0.65 ? "gold" : r > 0.25 ? "amber" : "orange",
  };
}

export function EmbersOverlay({
  enabled = false,
  count = 42,
  speed = 1,
}: EmbersConfig) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!enabled) return;
    const canvas = canvasRef.current;
    if (!canvas) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const safeCount = Math.max(10, Math.min(100, Math.round(count)));
    const safeSpeed = Math.max(0.3, Math.min(2.5, speed));

    const embers: Ember[] = Array.from({ length: safeCount }, () =>
      createEmber(width, height, true)
    );

    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener("resize", handleResize);

    let frame = 0;
    let rafId = 0;

    const draw = () => {
      frame += 1;
      const isDark = document.documentElement.classList.contains("dark");
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < embers.length; i++) {
        const e = embers[i];
        e.life += 1;
        e.y -= e.baseSpeed * safeSpeed;
        e.x += Math.sin(frame * e.swayFreq + e.phase) * e.swayAmp;

        const lifeRatio = e.life / e.maxLife;
        const fade = lifeRatio < 0.15
          ? lifeRatio / 0.15
          : lifeRatio > 0.78
          ? Math.max(0, 1 - (lifeRatio - 0.78) / 0.22)
          : 1;
        const flicker = 0.72 + 0.28 * Math.sin(frame * e.flickerSpeed + e.phase);
        const alpha = Math.max(0, Math.min(1, fade * flicker * e.depth * (isDark ? 0.92 : 0.65)));

        // Subtle heat-tail streak behind rising ember
        const tailLen = 5 + e.baseSpeed * 4 * safeSpeed;
        const grad = ctx.createLinearGradient(e.x, e.y, e.x, e.y + tailLen);
        if (e.hue === "gold") {
          grad.addColorStop(0, isDark ? `rgba(254, 240, 138, ${alpha})` : `rgba(217, 119, 6, ${alpha})`);
          grad.addColorStop(1, "rgba(251, 146, 60, 0)");
        } else if (e.hue === "amber") {
          grad.addColorStop(0, isDark ? `rgba(251, 146, 60, ${alpha})` : `rgba(194, 65, 12, ${alpha})`);
          grad.addColorStop(1, "rgba(255, 77, 0, 0)");
        } else {
          grad.addColorStop(0, isDark ? `rgba(255, 92, 26, ${alpha})` : `rgba(154, 52, 18, ${alpha})`);
          grad.addColorStop(1, "rgba(255, 77, 0, 0)");
        }

        ctx.strokeStyle = grad;
        ctx.lineWidth = Math.max(1, e.radius * 0.9);
        ctx.beginPath();
        ctx.moveTo(e.x, e.y);
        ctx.lineTo(e.x - Math.sin(frame * e.swayFreq + e.phase) * 2.5, e.y + tailLen);
        ctx.stroke();

        // Glowing core spark
        ctx.save();
        if (isDark) {
          ctx.shadowColor = e.hue === "gold" ? "rgba(251, 191, 36, 0.85)" : "rgba(255, 77, 0, 0)";
          ctx.shadowBlur = 7 * e.depth;
        }
        ctx.fillStyle =
          e.hue === "gold"
            ? isDark
              ? `rgba(254, 249, 195, ${alpha})`
              : `rgba(180, 83, 9, ${alpha})`
            : e.hue === "amber"
            ? isDark
              ? `rgba(253, 186, 116, ${alpha})`
              : `rgba(194, 65, 12, ${alpha})`
            : isDark
            ? `rgba(255, 120, 60, ${alpha})`
            : `rgba(154, 52, 18, ${alpha})`;
        ctx.beginPath();
        ctx.arc(e.x, e.y, e.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        if (e.life >= e.maxLife || e.y < -20 || e.x < -30 || e.x > width + 30) {
          embers[i] = createEmber(width, height, false);
        }
      }

      rafId = requestAnimationFrame(draw);
    };

    rafId = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", handleResize);
    };
  }, [enabled, count, speed]);

  if (!enabled) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-30 h-full w-full"
    />
  );
}


