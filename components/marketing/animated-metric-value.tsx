"use client";

import { useEffect, useRef } from "react";

type ParsedValue = {
  prefix: string;
  number: number;
  decimals: number;
  grouped: boolean;
  suffix: string;
};

/** "1,200+" → { prefix: "", number: 1200, grouped: true, suffix: "+" }. */
function parseMetricValue(value: string): ParsedValue | null {
  const match = /^(\D*?)(\d[\d,]*(?:\.\d+)?)(.*)$/.exec(value.trim());
  if (!match) return null;
  const [, prefix = "", raw = "", suffix = ""] = match;
  const number = Number(raw.replace(/,/g, ""));
  if (!Number.isFinite(number)) return null;
  return {
    prefix,
    number,
    decimals: raw.split(".")[1]?.length ?? 0,
    grouped: raw.includes(","),
    suffix,
  };
}

function formatValue(parsed: ParsedValue, current: number) {
  const fixed = current.toFixed(parsed.decimals);
  const body = parsed.grouped
    ? Number(fixed).toLocaleString("en-US", {
        minimumFractionDigits: parsed.decimals,
        maximumFractionDigits: parsed.decimals,
      })
    : fixed;
  return `${parsed.prefix}${body}${parsed.suffix}`;
}

const DURATION_MS = 1400;
/** Count from 60% of the figure, never from 0 (Guy point 3: no zeros in screenshots). */
export const COUNT_FROM_FRACTION = 0.6;

/**
 * Counts a verified metric up once when it scrolls into view.
 * SSR / no-JS / reduced-motion render the final value unchanged; only values
 * that start below the fold animate, so nothing above the fold flashes. The
 * final value stays on screen until the count starts, and the count starts at
 * 60% of it, so the figure is never shown as 0.
 * Frames write straight to the text node — no React re-render per tick.
 */
export function AnimatedMetricValue({ value }: { value: string }) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const node = ref.current;
    const parsed = parseMetricValue(value);
    if (!node || !parsed || parsed.number === 0) return;
    if (node.getBoundingClientRect().top < window.innerHeight) return;
    if (
      typeof IntersectionObserver === "undefined" ||
      typeof window.matchMedia !== "function" ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    let frame = 0;
    const from = parsed.number * COUNT_FROM_FRACTION;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        observer.disconnect();
        const start = performance.now();
        const tick = (now: number) => {
          const t = Math.min(1, (now - start) / DURATION_MS);
          const eased = 1 - Math.pow(1 - t, 3);
          node.textContent =
            t < 1 ? formatValue(parsed, from + (parsed.number - from) * eased) : value;
          if (t < 1) frame = requestAnimationFrame(tick);
        };
        frame = requestAnimationFrame(tick);
      },
      { threshold: 0.4 },
    );
    observer.observe(node);

    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      node.textContent = value;
    };
  }, [value]);

  return <span ref={ref}>{value}</span>;
}
