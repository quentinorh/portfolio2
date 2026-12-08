"use client";

import { useEffect, useState } from "react";
import { useReducedMotion } from "framer-motion";

const SCRAMBLE_CHARS = "#%&*+=<>/\\_-|";

type ScrambleTextProps = {
  text: string;
  className?: string;
  duration?: number;
};

function scramble(text: string, progress: number): string {
  const revealed = Math.floor(text.length * progress);
  return Array.from(text)
    .map((char, i) =>
      i < revealed || char === " " || char === "\n"
        ? char
        : SCRAMBLE_CHARS[Math.floor(Math.random() * SCRAMBLE_CHARS.length)],
    )
    .join("");
}

export default function ScrambleText({
  text,
  className = "",
  duration = 900,
}: ScrambleTextProps) {
  const reduceMotion = useReducedMotion();
  const [display, setDisplay] = useState(text);

  useEffect(() => {
    if (reduceMotion) return;
    let frame = 0;
    let start: number | null = null;
    const tick = (now: number) => {
      start ??= now;
      const progress = Math.min((now - start) / duration, 1);
      setDisplay(progress >= 1 ? text : scramble(text, progress));
      if (progress < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [text, duration, reduceMotion]);

  const shown = reduceMotion ? text : display;

  return (
    <span className={`relative inline-block ${className}`}>
      <span className="sr-only">{text}</span>
      {/* Texte final invisible : réserve la largeur et la hauteur */}
      <span aria-hidden="true" className="invisible whitespace-nowrap">{text}</span>
      <span aria-hidden="true" className="absolute inset-0 whitespace-nowrap">{shown}</span>
    </span>
  );
}
