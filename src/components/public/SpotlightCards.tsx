"use client";

import { useEffect } from "react";

const CARD_SELECTOR =
  "main article, main .eid-hero-shell, main .spotlight-card, main [data-spotlight='true']";

export function SpotlightCards() {
  useEffect(() => {
    let rafId = 0;

    const handleMove = (e: PointerEvent) => {
      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        const cards = document.querySelectorAll<HTMLElement>(CARD_SELECTOR);
        for (const card of cards) {
          const rect = card.getBoundingClientRect();
          const x = e.clientX - rect.left;
          const y = e.clientY - rect.top;
          card.style.setProperty("--spot-x", `${x}px`);
          card.style.setProperty("--spot-y", `${y}px`);
        }
      });
    };

    window.addEventListener("pointermove", handleMove, { passive: true });
    return () => {
      window.removeEventListener("pointermove", handleMove);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  return null;
}

export default SpotlightCards;