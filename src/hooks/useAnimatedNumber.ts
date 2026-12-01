"use client";

import { useEffect, useRef, useState } from "react";

function prefersReducedMotion(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** Ease-out-quart interpolation for KPI value changes. */
export function useAnimatedNumber(target: number, durationMs = 420): number {
  const [display, setDisplay] = useState(target);
  const displayRef = useRef(target);
  const frameRef = useRef<number | null>(null);

  useEffect(() => {
    let cancelled = false;
    const from = displayRef.current;
    const to = target;

    if (from === to || !Number.isFinite(to)) return;

    const apply = (value: number) => {
      if (cancelled) return;
      displayRef.current = value;
      setDisplay(value);
    };

    if (prefersReducedMotion()) {
      const id = requestAnimationFrame(() => apply(to));
      return () => {
        cancelled = true;
        cancelAnimationFrame(id);
      };
    }

    const start = performance.now();

    const tick = (now: number) => {
      if (cancelled) return;
      const t = Math.min(1, (now - start) / durationMs);
      const eased = 1 - Math.pow(1 - t, 4);
      apply(from + (to - from) * eased);
      if (t < 1) {
        frameRef.current = requestAnimationFrame(tick);
      } else {
        apply(to);
      }
    };

    frameRef.current = requestAnimationFrame(tick);

    return () => {
      cancelled = true;
      if (frameRef.current !== null) cancelAnimationFrame(frameRef.current);
    };
  }, [target, durationMs]);

  return display;
}
