"use client";

import { useEffect, useRef, useState } from "react";

type CursorMode = "IDLE" | "LINK" | "INPUT" | "BUTTON";
type SurfaceTone = "ORANGE" | "DARK_ORANGE" | "DARK_BLUE";

interface Ripple {
  id: number;
  x: number;
  y: number;
  tone: SurfaceTone;
}

function parseRgb(color: string): [number, number, number] | null {
  const m = color.match(/rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)/i);
  if (!m) return null;
  return [Number(m[1]), Number(m[2]), Number(m[3])];
}

function detectSurfaceTone(x: number, y: number, target: Element | null): SurfaceTone {
  const stack = document.elementsFromPoint
    ? document.elementsFromPoint(x, y)
    : target
      ? [target]
      : [];

  for (const el of stack) {
    if (!(el instanceof Element)) continue;
    if (el.closest("[data-cursor-root='true']")) continue;

    const cs = window.getComputedStyle(el);
    const bg = parseRgb(cs.backgroundColor);
    if (!bg || cs.backgroundColor === "transparent" || /rgba\([^)]+,\s*0\s*\)/i.test(cs.backgroundColor)) {
      continue;
    }

    const [r, g, b] = bg;
    if (r > 155 && g >= 40 && g < 165 && b < 70) return "DARK_BLUE";
    if (b > r + 25 && r < 90 && g < 120) return "DARK_ORANGE";
    return "ORANGE";
  }

  return "ORANGE";
}

const TONE_STYLES: Record<
  SurfaceTone,
  {
    dot: string;
    ringBorder: string;
    tick: string;
    hud: string;
    ripple: string;
  }
> = {
  ORANGE: {
    dot: "bg-[var(--zolf-accent,#ff5a1f)] shadow-[0_0_0_1.5px_rgba(15,23,42,0.55)]",
    ringBorder: "border-[var(--zolf-accent,#ff5a1f)]",
    tick: "bg-[var(--zolf-accent,#ff5a1f)]",
    hud: "border-[var(--zolf-accent,#ff5a1f)] bg-[#0f172a] text-[var(--zolf-accent-text,#ff7a45)]",
    ripple: "border-[var(--zolf-accent,#ff5a1f)]",
  },
  DARK_ORANGE: {
    dot: "bg-[var(--zolf-accent,#c2410c)] shadow-[0_0_0_1.5px_rgba(255,255,255,0.65)]",
    ringBorder: "border-[var(--zolf-accent,#c2410c)]",
    tick: "bg-[var(--zolf-accent,#c2410c)]",
    hud: "border-[var(--zolf-accent-border,#9a3412)] bg-[#0f172a] text-[var(--zolf-accent-text,#fb923c)]",
    ripple: "border-[var(--zolf-accent,#c2410c)]",
  },
  DARK_BLUE: {
    dot: "bg-[#0f172a] shadow-[0_0_0_1.5px_rgba(255,255,255,0.7)]",
    ringBorder: "border-[#0f172a]",
    tick: "bg-[#0f172a]",
    hud: "border-[#0f172a] bg-[#172554] text-[#dbeafe]",
    ripple: "border-[#0f172a]",
  },
};

export function BlueprintCursor() {
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const hudTagRef = useRef<HTMLDivElement>(null);

  const modeRef = useRef<CursorMode>("IDLE");
  const pressedRef = useRef(false);
  const toneRef = useRef<SurfaceTone>("ORANGE");

  const [enabled, setEnabled] = useState(false);
  const [visible, setVisible] = useState(false);
  const [mode, setMode] = useState<CursorMode>("IDLE");
  const [tone, setTone] = useState<SurfaceTone>("ORANGE");
  const [ripples, setRipples] = useState<Ripple[]>([]);

  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia("(pointer: fine)").matches) {
      return;
    }

    document.documentElement.classList.add("has-blueprint-cursor");
    setEnabled(true);

    let mouseX = -100;
    let mouseY = -100;
    let ringX = -100;
    let ringY = -100;
    let initialized = false;
    let rafId = 0;
    let lastToneCheck = 0;

    const detectMode = (el: EventTarget | null): CursorMode => {
      if (!(el instanceof Element)) return "IDLE";
      if (el.closest("input, textarea, select, [contenteditable='true']")) return "INPUT";
      if (el.closest("button, [role='button']")) return "BUTTON";
      if (el.closest("a, label, [data-cursor='pointer']")) return "LINK";
      return "IDLE";
    };

    const applyTone = (nextTone: SurfaceTone) => {
      if (nextTone !== toneRef.current) {
        toneRef.current = nextTone;
        setTone(nextTone);
      }
    };

    const onMove = (e: MouseEvent) => {
      mouseX = e.clientX;
      mouseY = e.clientY;

      if (!initialized) {
        ringX = mouseX;
        ringY = mouseY;
        initialized = true;
      }

      setVisible(true);

      const targetEl = e.target instanceof Element ? e.target : null;
      const nextMode = detectMode(targetEl);
      if (nextMode !== modeRef.current) {
        modeRef.current = nextMode;
        setMode(nextMode);
      }

      const now = performance.now();
      if (now - lastToneCheck > 120) {
        lastToneCheck = now;
        applyTone(detectSurfaceTone(mouseX, mouseY, targetEl));
      }

      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0)`;
      }
      if (hudTagRef.current) {
        hudTagRef.current.style.transform = `translate3d(${mouseX + 20}px, ${mouseY + 18}px, 0)`;
      }
    };

    const onLeave = () => setVisible(false);
    const onEnter = () => setVisible(true);

    const onDown = (e: MouseEvent) => {
      pressedRef.current = true;
      const targetEl = e.target instanceof Element ? e.target : null;
      const activeTone = detectSurfaceTone(e.clientX, e.clientY, targetEl);
      applyTone(activeTone);

      const id = Date.now() + Math.random();
      setRipples((prev) => [...prev.slice(-3), { id, x: e.clientX, y: e.clientY, tone: activeTone }]);
      window.setTimeout(() => {
        setRipples((prev) => prev.filter((r) => r.id !== id));
      }, 450);
    };

    const onUp = () => {
      pressedRef.current = false;
    };

    const animate = () => {
      ringX += (mouseX - ringX) * 0.24;
      ringY += (mouseY - ringY) * 0.24;

      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${ringX.toFixed(1)}px, ${ringY.toFixed(1)}px, 0)`;
      }

      rafId = window.requestAnimationFrame(animate);
    };

    window.addEventListener("mousemove", onMove, { passive: true });
    document.addEventListener("mouseleave", onLeave);
    document.addEventListener("mouseenter", onEnter);
    window.addEventListener("mousedown", onDown);
    window.addEventListener("mouseup", onUp);
    rafId = window.requestAnimationFrame(animate);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("mousemove", onMove);
      document.removeEventListener("mouseleave", onLeave);
      document.removeEventListener("mouseenter", onEnter);
      window.removeEventListener("mousedown", onDown);
      window.removeEventListener("mouseup", onUp);
      document.documentElement.classList.remove("has-blueprint-cursor");
    };
  }, []);

  if (!enabled) return null;

  const palette = TONE_STYLES[tone];
  const boxClass =
    mode === "INPUT"
      ? "h-8 w-1.5 -translate-x-1/2 -translate-y-1/2"
      : mode === "BUTTON"
        ? "h-9 w-9 -translate-x-1/2 -translate-y-1/2 scale-105"
        : mode === "LINK"
          ? "h-8 w-8 -translate-x-1/2 -translate-y-1/2"
          : "h-7 w-7 -translate-x-1/2 -translate-y-1/2";

  return (
    <div data-cursor-root="true" className="print:hidden pointer-events-none fixed inset-0 z-[9996]">
      {ripples.map((r) => (
        <span
          key={r.id}
          style={{ left: r.x, top: r.y }}
          className={`fixed h-8 w-8 -translate-x-1/2 -translate-y-1/2 animate-ping border ${TONE_STYLES[r.tone].ripple} opacity-75`}
        />
      ))}

      <div
        ref={dotRef}
        className={`fixed left-0 top-0 z-[9999] -translate-x-1/2 -translate-y-1/2 h-1.5 w-1.5 ${palette.dot} ${
          visible ? "opacity-100" : "opacity-0"
        }`}
      />

      <div
        ref={ringRef}
        className={`fixed left-0 top-0 z-[9998] will-change-transform ${
          visible ? "opacity-100" : "opacity-0"
        }`}
      >
        <div className={`relative transition-[width,height,transform] duration-150 ease-out ${boxClass}`}>
          {mode === "INPUT" ? (
            <span className={`block h-full w-[2px] mx-auto ${palette.tick}`} />
          ) : (
            <>
              <span className={`absolute left-0 top-0 h-2.5 w-2.5 border-l-2 border-t-2 ${palette.ringBorder}`} />
              <span className={`absolute right-0 top-0 h-2.5 w-2.5 border-r-2 border-t-2 ${palette.ringBorder}`} />
              <span className={`absolute bottom-0 left-0 h-2.5 w-2.5 border-b-2 border-l-2 ${palette.ringBorder}`} />
              <span className={`absolute bottom-0 right-0 h-2.5 w-2.5 border-b-2 border-r-2 ${palette.ringBorder}`} />
              <span className={`absolute left-1/2 top-0 h-1 w-[1px] -translate-x-1/2 ${palette.tick}`} />
              <span className={`absolute bottom-0 left-1/2 h-1 w-[1px] -translate-x-1/2 ${palette.tick}`} />
              <span className={`absolute left-0 top-1/2 h-[1px] w-1 -translate-y-1/2 ${palette.tick}`} />
              <span className={`absolute right-0 top-1/2 h-[1px] w-1 -translate-y-1/2 ${palette.tick}`} />
            </>
          )}
        </div>
      </div>

      <div
        ref={hudTagRef}
        className={`fixed left-0 top-0 z-[9997] border px-1.5 py-0.5 font-mono text-[8px] font-bold tracking-[0.18em] transition-opacity duration-150 ${palette.hud} ${
          visible && mode !== "IDLE" ? "opacity-100" : "opacity-0"
        }`}
      >
        {mode}
      </div>
    </div>
  );
}
