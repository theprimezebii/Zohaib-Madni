"use client";

import { useRef, useState, type MouseEvent, type ReactNode } from "react";

interface BlueprintTiltCardProps {
  children: ReactNode;
  className?: string;
}

export function BlueprintTiltCard({ children, className = "" }: BlueprintTiltCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [transform, setTransform] = useState("perspective(900px) rotateX(0deg) rotateY(0deg)");
  const [glow, setGlow] = useState({ x: 50, y: 50, opacity: 0 });

  function handleMove(e: MouseEvent<HTMLDivElement>) {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    const rx = (0.5 - py) * 7;
    const ry = (px - 0.5) * 7;
    setTransform(`perspective(900px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translateY(-2px)`);
    setGlow({ x: px * 100, y: py * 100, opacity: 1 });
  }

  function handleLeave() {
    setTransform("perspective(900px) rotateX(0deg) rotateY(0deg) translateY(0px)");
    setGlow((g) => ({ ...g, opacity: 0 }));
  }

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      style={{ transform, transition: "transform 0.18s cubic-bezier(0.22, 1, 0.36, 1)" }}
      className={`bp-card overflow-hidden ${className}`}
    >
      <div
        className="pointer-events-none absolute inset-0 transition-opacity duration-200"
        style={{
          opacity: glow.opacity,
          background: `radial-gradient(260px circle at ${glow.x}% ${glow.y}%, var(--zolf-accent-soft, rgba(255,77,0,0.12)), transparent 65%)`,
        }}
      />
      <div className="relative z-10 h-full">{children}</div>
    </div>
  );
}


