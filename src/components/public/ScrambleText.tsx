"use client";

import { useEffect, useState, useCallback, useRef } from "react";

const GLYPHS = "ABCDEFHKLMNPRSTUVWXYZ0123456789";

export function ScrambleText({
  text,
  className = "",
}: {
  text: string;
  className?: string;
}) {
  const [display, setDisplay] = useState(text);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const runScramble = useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    let iteration = 0;

    timerRef.current = setInterval(() => {
      setDisplay(
        text
          .split("")
          .map((char, idx) => {
            if (char === " ") return " ";
            if (idx < iteration) return text[idx];
            return GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
          })
          .join("")
      );

      iteration += 0.18;
      if (iteration >= text.length) {
        setDisplay(text);
        if (timerRef.current) clearInterval(timerRef.current);
      }
    }, 58);
  }, [text]);

  useEffect(() => {
    runScramble();
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [runScramble]);

  const realWords = text.split(" ");
  const displayWords = display.split(" ");

  return (
    <span
      onMouseEnter={runScramble}
      className={`inline-flex flex-wrap items-baseline gap-x-[0.28em] ${className}`}
      aria-label={text}
    >
      {realWords.map((word, wIdx) => (
        <span key={wIdx} className="relative inline-block whitespace-nowrap">
          <span className="invisible select-none" aria-hidden="true">
            {word}
          </span>
          <span
            className="absolute inset-0 whitespace-nowrap"
            aria-hidden="true"
          >
            {displayWords[wIdx] ?? word}
          </span>
        </span>
      ))}
    </span>
  );
}