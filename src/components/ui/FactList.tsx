"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";

export interface FactLogo {
  src: string;
  alt: string;
}

export interface FactItem {
  label: string;
  value: string;
  /** Optional monochrome SVG logo rendered at 28px height ONLY when verified in repo. */
  logo?: FactLogo;
}

export interface FactListProps {
  items: FactItem[];
  surface?: "light" | "dark";
  size?: "md" | "lg";
  layout?: "default" | "colophon";
  className?: string;
  /** Disables entrance transition when placed inside an already-visible above-the-fold hero. */
  reveal?: boolean;
}

interface NumericSpec {
  target: number;
  suffix: string;
  useGrouping: boolean;
}

function parsePureNumeric(raw: string): NumericSpec | null {
  const trimmed = raw.trim();
  const match = trimmed.match(/^([\d.,]+)(\+|%)?$/);
  if (!match) return null;
  const digits = match[1].replace(/[^\d]/g, "");
  const numeric = Number.parseInt(digits, 10);
  if (!Number.isFinite(numeric) || numeric <= 0) return null;
  // Identifier codes (such as 8-digit NPSN "20404181") stay literal without count-up or dot grouping.
  if (digits.length >= 7 && !trimmed.includes(".")) return null;
  const isYear = /^(19|20)\d{2}$/.test(digits) && !match[2];
  return {
    target: numeric,
    suffix: match[2] || "",
    useGrouping: trimmed.includes(".") || (numeric >= 1000 && digits.length < 7 && !isYear),
  };
}

function formatNumeric(value: number, spec: NumericSpec): string {
  const formatted = spec.useGrouping
    ? value.toLocaleString("id-ID")
    : String(value);
  return `${formatted}${spec.suffix}`;
}

/**
 * Semantic `<dl>` fact strip displaying 2x2 on mobile/tablet and 4 columns from 1024px.
 * Uses typography scale contrast + 0.5px hairline dividers with zero icons, fills, or pills.
 */
export default function FactList({
  items,
  surface = "light",
  size = "md",
  layout = "default",
  className = "",
  reveal = true,
}: FactListProps) {
  const listRef = useRef<HTMLDListElement>(null);
  const [hasEntered, setHasEntered] = useState(!reveal);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  const numericSpecs = useMemo(
    () => items.map((item) => parsePureNumeric(item.value)),
    [items]
  );

  const [counts, setCounts] = useState<number[]>(() =>
    numericSpecs.map((spec) => (spec ? spec.target : 0))
  );

  useEffect(() => {
    setCounts(numericSpecs.map((spec) => (spec ? spec.target : 0)));
  }, [numericSpecs]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    setPrefersReducedMotion(media.matches);
    const onChange = (e: MediaQueryListEvent) =>
      setPrefersReducedMotion(e.matches);
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    const el = listRef.current;
    if (!el) return;

    let rafId = 0;
    let hasCounted = false;

    const runCountUp = () => {
      if (hasCounted) return;
      hasCounted = true;
      setHasEntered(true);

      if (prefersReducedMotion || numericSpecs.every((s) => s === null)) {
        setCounts(numericSpecs.map((s) => (s ? s.target : 0)));
        return;
      }

      const duration = 900;
      const start = performance.now();

      const step = (now: number) => {
        const elapsed = now - start;
        const progress = Math.min(elapsed / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        setCounts(
          numericSpecs.map((spec) =>
            spec ? Math.max(1, Math.round(spec.target * eased)) : 0
          )
        );
        if (progress < 1) {
          rafId = requestAnimationFrame(step);
        } else {
          setCounts(numericSpecs.map((spec) => (spec ? spec.target : 0)));
        }
      };

      rafId = requestAnimationFrame(step);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          runCountUp();
          observer.disconnect();
        }
      },
      { threshold: 0.2 }
    );

    observer.observe(el);
    return () => {
      observer.disconnect();
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [numericSpecs, prefersReducedMotion]);

  const isDark = surface === "dark";
  const isLarge = size === "lg";
  const isColophon = layout === "colophon";
  const desktopColsClass = isColophon
    ? "grid-cols-3"
    : items.length === 3
      ? "grid-cols-2 lg:grid-cols-3"
      : "grid-cols-2 lg:grid-cols-4";
  const borderClass = isDark
    ? "border-[var(--hairline-dark)]"
    : "border-[var(--hairline)] dark:border-[var(--hairline-dark)]";
  const valueColorClass = isDark
    ? "text-[var(--text-dark)]"
    : isLarge || isColophon
      ? "text-[var(--brand-900)] dark:text-[var(--text-dark)]"
      : "text-[var(--text)] dark:text-[var(--text-dark)]";
  const labelColorClass = isDark
    ? "text-[var(--text-2-dark)]"
    : "text-[var(--text-2)] dark:text-[var(--text-2-dark)]";

  return (
    <dl
      ref={listRef}
      className={`m-0 grid ${desktopColsClass} border-t-[0.5px] ${borderClass} ${className}`.trim()}
    >
      {items.map((item, idx) => {
        const spec = numericSpecs[idx];
        const isFirstColMobile = idx % 2 === 0;
        const isSecondRowMobile = idx >= 2;
        const isSpanningOddLastMobile = !isColophon && items.length === 3 && idx === 2;

        const paddingClass = isColophon
          ? [
              "py-5 min-[900px]:py-0 min-[900px]:pt-[28px]",
              idx === 0
                ? "pl-0 pr-2.5 min-[900px]:pr-5"
                : "px-2.5 min-[900px]:px-5",
            ].join(" ")
          : [
              "py-6 lg:py-8",
              isSpanningOddLastMobile
                ? "col-span-2 lg:col-span-1 px-0"
                : isFirstColMobile
                  ? "pl-0 pr-5 sm:pr-6"
                  : "pl-5 sm:pl-6 pr-0",
              idx === 0 ? "lg:pl-0 lg:pr-6" : "lg:px-6",
            ].join(" ");

        const cellDividerClass = isColophon
          ? idx > 0
            ? `border-l-[0.5px] ${borderClass}`
            : ""
          : [
              !isFirstColMobile && !isSpanningOddLastMobile
                ? `border-l-[0.5px] ${borderClass}`
                : "",
              idx > 0
                ? `lg:border-l-[0.5px] ${borderClass}`
                : "lg:border-l-0",
              isSecondRowMobile ? `border-t-[0.5px] ${borderClass} lg:border-t-0` : "",
            ]
              .filter(Boolean)
              .join(" ");

        const motionStyle: React.CSSProperties | undefined =
          reveal && !prefersReducedMotion
            ? {
                transitionDelay: `${idx * 60}ms`,
              }
            : undefined;

        const revealClass =
          reveal && !prefersReducedMotion
            ? `transition-[transform,opacity] duration-[600ms] ease-apple motion-reduce:transform-none motion-reduce:opacity-100 ${
                hasEntered
                  ? "opacity-100 translate-y-0"
                  : "opacity-0 translate-y-6"
              }`
            : "opacity-100 translate-y-0";

        const valueSizeClass = spec
          ? isColophon
            ? "text-[clamp(28px,6vw,32px)] min-[900px]:text-[clamp(30px,3vw,44px)] leading-[1.1] whitespace-nowrap min-h-[1.1em]"
            : isLarge
              ? "text-[clamp(34px,3.8vw,52px)] leading-[1.1] whitespace-nowrap min-h-[1.1em]"
              : "text-[clamp(26px,3vw,36px)] leading-[1.12] whitespace-nowrap min-h-[1.1em]"
          : "text-[clamp(16px,4.2vw,22px)] sm:text-[clamp(20px,2.4vw,28px)] lg:text-[clamp(22px,2.1vw,30px)] leading-[1.12]";

        const labelSizeClass = isColophon
          ? "text-[13px] min-[900px]:text-[15px] leading-[1.35] mt-1.5 min-[900px]:mt-2"
          : isLarge
            ? "text-[15px] leading-[1.4] mt-2"
            : "text-[14px] leading-[1.4] mt-2";

        return (
          <div
            key={`${item.label}-${idx}`}
            style={motionStyle}
            className={`flex flex-col-reverse justify-end items-start min-w-0 ${paddingClass} ${cellDividerClass} ${revealClass}`.trim()}
          >
            <dt className={`${labelSizeClass} ${labelColorClass}`}>
              {item.label}
            </dt>

            <dd
              className={`m-0 w-full font-semibold tracking-[-0.02em] tabular-nums [text-wrap:balance] ${valueSizeClass} ${valueColorClass}`.trim()}
            >
              {item.logo ? (
                <img
                  src={item.logo.src}
                  alt={item.logo.alt}
                  className="h-7 w-auto opacity-90 object-contain"
                />
              ) : spec ? (
                formatNumeric(counts[idx] ?? spec.target, spec)
              ) : (
                item.value
              )}
            </dd>
          </div>
        );
      })}
    </dl>
  );
}
