"use client";

import { useEffect, useRef } from "react";

export interface SnowConfig {
  enabled?: boolean;
  count?: number;
  speed?: number;
  caps?: boolean;
}

interface Flake {
  x: number;
  y: number;
  r: number;
  baseSpeed: number;
  drift: number;
  wobble: number;
  opacity: number;
  angle: number;
  spin: number;
  isCrystal: boolean;
}

export function SnowOverlay({
  enabled = true,
  count = 55,
  speed = 1,
  caps = true,
}: SnowConfig) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const root = document.documentElement;
    if (enabled && caps) {
      root.setAttribute("data-snow-caps", "on");
    } else {
      root.removeAttribute("data-snow-caps");
    }
    return () => root.removeAttribute("data-snow-caps");
  }, [enabled, caps]);

  useEffect(() => {
    if (!enabled) return;
    const canvas = canvasRef.current;
    if (!canvas) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const safeCount = Math.max(10, Math.min(140, Math.round(count)));
    const safeSpeed = Math.max(0.25, Math.min(3, speed));

    const flakes: Flake[] = Array.from({ length: safeCount }, (_, i) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: 1.5 + Math.random() * 2.8,
      baseSpeed: 0.35 + Math.random() * 0.85,
      drift: (Math.random() - 0.5) * 0.35,
      wobble: Math.random() * Math.PI * 2,
      opacity: 0.35 + Math.random() * 0.5,
      angle: Math.random() * Math.PI * 2,
      spin: (Math.random() - 0.5) * 0.015,
      isCrystal: i % 4 === 0,
    }));

    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener("resize", handleResize);

    let rafId = 0;
    const drawCrystal = (x: number, y: number, r: number, angle: number, color: string) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(angle);
      ctx.strokeStyle = color;
      ctx.lineWidth = 1.1;
      for (let i = 0; i < 3; i++) {
        ctx.beginPath();
        ctx.moveTo(-r, 0);
        ctx.lineTo(r, 0);
        ctx.stroke();
        ctx.rotate(Math.PI / 3);
      }
      ctx.restore();
    };

    const draw = () => {
      const isDark = document.documentElement.classList.contains("dark");
      ctx.clearRect(0, 0, width, height);

      for (const f of flakes) {
        const color = isDark
          ? `rgba(241, 245, 249, ${f.opacity})`
          : `rgba(59, 130, 246, ${Math.min(0.85, f.opacity * 0.95)})`;

        if (f.isCrystal) {
          drawCrystal(f.x, f.y, f.r + 1.8, f.angle, color);
        } else {
          ctx.beginPath();
          ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
          ctx.fillStyle = color;
          ctx.fill();
        }

        f.wobble += 0.015 * safeSpeed;
        f.y += f.baseSpeed * safeSpeed;
        f.x += f.drift + Math.sin(f.wobble) * 0.35;
        f.angle += f.spin * safeSpeed;

        if (f.y > height + 10) {
          f.y = -10;
          f.x = Math.random() * width;
        }
        if (f.x > width + 10) f.x = -10;
        if (f.x < -10) f.x = width + 10;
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
      className="pointer-events-none fixed inset-0 z-40 h-full w-full"
    />
  );
}

