"use client";

import { useEffect, useRef } from "react";

export interface CyberRainConfig {
  enabled?: boolean;
  count?: number;
  speed?: number;
}

interface ColumnDrop {
  x: number;
  y: number;
  trailLen: number;
  baseSpeed: number;
  depth: number; // 0.5 (far) to 1.0 (near)
  glyphs: string[];
  tick: number;
  mutateEvery: number;
}

const GLYPHS = ["0", "1", "A", "B", "C", "D", "E", "F", "X", "7", "9", "/", ":", "#"];

function randomGlyph() {
  return GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
}

export function CyberRainOverlay({
  enabled = false,
  count = 32,
  speed = 1,
}: CyberRainConfig) {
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

    const safeCount = Math.max(8, Math.min(90, Math.round(count)));
    const safeSpeed = Math.max(0.3, Math.min(2.5, speed));

    const makeDrop = (randomY: boolean): ColumnDrop => {
      const depth = 0.55 + Math.random() * 0.45;
      const trailLen = Math.floor(4 + Math.random() * 5);
      return {
        x: Math.random() * width,
        y: randomY ? Math.random() * height : -Math.random() * 140,
        trailLen,
        baseSpeed: (1.1 + Math.random() * 1.9) * depth,
        depth,
        glyphs: Array.from({ length: trailLen }, randomGlyph),
        tick: 0,
        mutateEvery: Math.floor(4 + Math.random() * 8),
      };
    };

    const drops: ColumnDrop[] = Array.from({ length: safeCount }, () => makeDrop(true));

    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener("resize", handleResize);

    let rafId = 0;
    const draw = () => {
      const isDark = document.documentElement.classList.contains("dark");
      ctx.clearRect(0, 0, width, height);

      for (const d of drops) {
        const fontSize = Math.round(9 + d.depth * 4);
        const step = fontSize + 2;
        ctx.font = `700 ${fontSize}px ui-monospace, SFMono-Regular, Menlo, monospace`;

        // Mutate one random glyph in the trail periodically for live terminal feel
        d.tick += 1;
        if (d.tick >= d.mutateEvery) {
          d.tick = 0;
          const idx = Math.floor(Math.random() * d.glyphs.length);
          d.glyphs[idx] = randomGlyph();
        }

        // Draw tapering gradient trail behind the head
        for (let i = 0; i < d.trailLen; i++) {
          const gy = d.y - i * step;
          if (gy < -step || gy > height + step) continue;

          const fade = 1 - i / d.trailLen;
          if (i === 0) {
            // Bright leading head
            ctx.fillStyle = isDark
              ? `rgba(220, 255, 240, ${Math.min(0.85, 0.55 * d.depth)})`
              : `rgba(5, 150, 105, ${Math.min(0.75, 0.55 * d.depth)})`;
            ctx.shadowColor = isDark ? "rgba(0, 255, 102, 0.7)" : "transparent";
            ctx.shadowBlur = isDark ? 6 : 0;
          } else if (i === 1) {
            // Cyan transition
            ctx.fillStyle = isDark
              ? `rgba(0, 212, 255, ${0.42 * fade * d.depth})`
              : `rgba(14, 165, 233, ${0.4 * fade * d.depth})`;
            ctx.shadowBlur = 0;
          } else {
            // Neon green tail fading out
            ctx.fillStyle = isDark
              ? `rgba(0, 255, 102, ${0.32 * fade * d.depth})`
              : `rgba(16, 185, 129, ${0.32 * fade * d.depth})`;
            ctx.shadowBlur = 0;
          }

          ctx.fillText(d.glyphs[i], d.x, gy);
        }

        ctx.shadowBlur = 0;
        d.y += d.baseSpeed * safeSpeed;

        if (d.y - d.trailLen * step > height + 20) {
          Object.assign(d, makeDrop(false));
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
