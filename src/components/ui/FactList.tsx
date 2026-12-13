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
  layout?: "default" | "colophon" | "ledger";
  /** Renders phone ledger rows (<600px) & 3-col tablet (600-899px) inside hero colophon while keeping >=900px identical. */
  mobileLedger?: boolean;
  className?: string;
  /** Disables entrance transition when placed inside an already-visible above-the-fold hero. */
  reveal?: boolean;
  /** Renders vertical 0-9 digit odometer strips (hero true quantities only; years remain static fade/rise). */
  odometer?: boolean;
  /** True when parent hero entrance timeline owns odometer playback; false triggers once in view. */
  introManaged?: boolean;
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
  // Identifier codes (such as 8-digit NPSN) and standalone years ("1952") never count up or roll.
  if (digits.length >= 7 && !trimmed.includes(".")) return null;
  const isYear = /^(19|20)\d{2}$/.test(digits) && !match[2];
  if (isYear) return null;
  return {
    target: numeric,
    suffix: match[2] || "",
    useGrouping: trimmed.includes(".") || numeric >= 1000,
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
  mobileLedger = false,
  className = "",
  reveal = true,
  odometer = false,
  introManaged = false,
}: FactListProps) {
  const listRef = useRef<HTMLDListElement>(null);
  const [hasEntered, setHasEntered] = useState(!reveal);
  const [ledgerInView, setLedgerInView] = useState(false);
  const [odoInView, setOdoInView] = useState(false);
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
      setLedgerInView(true);
      setOdoInView(true);

      if (odometer || prefersReducedMotion || numericSpecs.every((s) => s === null)) {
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
      { threshold: layout === "ledger" || (layout === "colophon" && mobileLedger) ? 0.08 : 0.2 }
    );

    observer.observe(el);
    return () => {
      observer.disconnect();
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [numericSpecs, prefersReducedMotion, odometer, layout, mobileLedger]);

  const isDark = surface === "dark";
  const isLarge = size === "lg";
  const isColophon = layout === "colophon";
  const isLedger = layout === "ledger";
  const usesMobileLedger = isLedger || (isColophon && mobileLedger);
  const desktopColsClass = isColophon
    ? usesMobileLedger
      ? "grid-cols-[1.16fr_1.04fr_0.92fr] min-[600px]:grid-cols-3"
      : "grid-cols-3"
    : isLedger
      ? "grid-cols-1 min-[600px]:grid-cols-3"
      : items.length === 3
        ? "grid-cols-2 lg:grid-cols-3"
        : "grid-cols-2 lg:grid-cols-4";
  const borderClass = isDark
    ? "border-[var(--hairline-dark)]"
    : "border-[var(--hairline)] dark:border-[var(--hairline-dark)]";
  const valueColorClass = isDark
    ? "text-[var(--text-dark)]"
    : isLarge || isColophon || isLedger
      ? "text-[var(--brand-900)] dark:text-[var(--text-dark)]"
      : "text-[var(--text)] dark:text-[var(--text-dark)]";
  const labelColorClass = isDark
    ? "text-[var(--text-2-dark)]"
    : "text-[var(--text-2)] dark:text-[var(--text-2-dark)]";

  const hairlineColorClass = isDark
    ? "bg-[var(--hairline-dark)]"
    : "bg-[var(--hairline)] dark:bg-[var(--hairline-dark)]";

  return (
    <div className={`relative w-full ${className}`.trim()}>
      {isColophon || isLedger ? (
        <span
          aria-hidden="true"
          className={`hero-stats-hairline block h-[0.5px] w-full ${hairlineColorClass}`}
        />
      ) : null}
      <dl
        ref={listRef}
        data-odo-inview={odometer && odoInView && (!introManaged || usesMobileLedger) ? "true" : undefined}
        data-ledger-inview={usesMobileLedger && ledgerInView ? "true" : undefined}
        className={`m-0 grid ${desktopColsClass} ${isColophon || isLedger ? "" : `border-t-[0.5px] ${borderClass}`}`.trim()}
      >
        {items.map((item, idx) => {
          const spec = numericSpecs[idx];
          const isFirstColMobile = idx % 2 === 0;
          const isSecondRowMobile = idx >= 2;
          const isSpanningOddLastMobile = !isColophon && !isLedger && items.length === 3 && idx === 2;

          const paddingClass = usesMobileLedger
            ? isColophon
              ? [
                  "py-2.5 min-[400px]:py-3 min-[600px]:py-3.5 min-[900px]:py-0 min-[900px]:pt-[28px]",
                  idx === 0
                    ? "pl-0 pr-2 min-[600px]:pl-0 min-[600px]:pr-5 min-[900px]:pl-[var(--hero-pad-x)] min-[900px]:pr-6"
                    : idx === items.length - 1
                      ? "pl-2.5 pr-0 min-[600px]:px-5 min-[900px]:px-6"
                      : "px-2.5 min-[600px]:px-5 min-[900px]:px-6",
                ].join(" ")
              : [
                  "py-[18px] min-[600px]:py-0 min-[600px]:pt-7",
                  idx === 0 ? "px-0 min-[600px]:pl-0 min-[600px]:pr-5" : "px-0 min-[600px]:px-5",
                ].join(" ")
            : isColophon
              ? [
                  "py-5 min-[900px]:py-0 min-[900px]:pt-[28px]",
                  idx === 0
                    ? "pl-0 pr-2.5 min-[600px]:pr-6 min-[900px]:pl-[var(--hero-pad-x)] min-[900px]:pr-6"
                    : "px-2.5 min-[600px]:px-6",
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

          const cellDividerClass = usesMobileLedger
            ? isColophon
              ? idx > 0
                ? `border-l-[0.5px] ${borderClass}`
                : ""
              : idx > 0
                ? `border-t-[0.5px] min-[600px]:border-t-0 min-[600px]:border-l-[0.5px] ${borderClass}`
                : ""
            : isColophon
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

          const motionStyle: React.CSSProperties | undefined = usesMobileLedger
            ? ({ "--ledger-delay": `${idx * 60}ms` } as React.CSSProperties)
            : reveal && !prefersReducedMotion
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
            ? usesMobileLedger
              ? isColophon
                ? "text-[clamp(20px,5.6vw,27px)] min-[600px]:text-[clamp(26px,3.6vw,36px)] min-[900px]:text-[clamp(28px,2.7vw,40px)] leading-[1.08] min-[900px]:leading-[1.1] whitespace-nowrap min-h-[1.08em]"
                : "text-[clamp(30px,9.2vw,40px)] min-[360px]:text-[clamp(32px,9.4vw,40px)] min-[600px]:text-[clamp(28px,3.6vw,38px)] leading-[1.1] whitespace-nowrap min-h-[1.1em]"
              : isColophon
                ? "text-[clamp(28px,2.7vw,40px)] leading-[1.1] whitespace-nowrap min-h-[1.1em]"
                : isLarge
                  ? "text-[clamp(34px,3.8vw,52px)] leading-[1.1] whitespace-nowrap min-h-[1.1em]"
                  : "text-[clamp(26px,3vw,36px)] leading-[1.12] whitespace-nowrap min-h-[1.1em]"
            : usesMobileLedger
              ? isColophon
                ? "text-[clamp(20px,5.6vw,27px)] min-[600px]:text-[clamp(26px,3.6vw,36px)] min-[900px]:text-[clamp(28px,2.7vw,40px)] leading-[1.08] min-[900px]:leading-[1.1] whitespace-nowrap min-h-[1.08em]"
                : "text-[clamp(30px,9.2vw,40px)] min-[360px]:text-[clamp(32px,9.4vw,40px)] min-[600px]:text-[clamp(28px,3.6vw,38px)] leading-[1.1] whitespace-nowrap min-h-[1.1em]"
              : isColophon
                ? "text-[clamp(28px,2.7vw,40px)] leading-[1.1] whitespace-nowrap min-h-[1.1em]"
                : "text-[clamp(16px,4.2vw,22px)] sm:text-[clamp(20px,2.4vw,28px)] lg:text-[clamp(22px,2.1vw,30px)] leading-[1.12]";

          const labelSizeClass = usesMobileLedger
            ? isColophon
              ? "text-[11.5px] min-[390px]:text-[12.5px] min-[600px]:text-[14px] min-[900px]:text-[15px] leading-[1.3] min-[600px]:leading-[1.35] mt-1 min-[600px]:mt-2 min-[390px]:whitespace-nowrap"
              : "text-[16px] min-[600px]:text-[14px] leading-[1.35] mt-0 min-[600px]:mt-2 whitespace-nowrap"
            : isColophon
              ? "text-[13px] min-[900px]:text-[15px] leading-[1.35] mt-1.5 min-[900px]:mt-2"
              : isLarge
                ? "text-[15px] leading-[1.4] mt-2"
                : "text-[14px] leading-[1.4] mt-2";

          // Build per-character tokens for odometer rendering (only numeric digits roll; separators/years stay static)
          const chars = odometer && spec ? Array.from(item.value) : null;
          const totalDigits = chars
            ? chars.filter((ch) => ch >= "0" && ch <= "9").length
            : 0;
          let digitCursor = 0;

          return (
            <div
              key={`${item.label}-${idx}`}
              style={motionStyle}
              className={`${
                usesMobileLedger
                  ? isColophon
                    ? "hero-stat-cell hero-ledger-row flex flex-col-reverse justify-end items-start min-w-0"
                    : "hero-stat-cell hero-ledger-row grid grid-cols-[minmax(112px,41%)_minmax(0,1fr)] items-baseline gap-x-3 min-[600px]:flex min-[600px]:flex-col-reverse min-[600px]:justify-end min-[600px]:items-start min-w-0"
                  : "hero-stat-cell flex flex-col-reverse justify-end items-start min-w-0"
              } ${paddingClass} ${cellDividerClass} ${revealClass}`.trim()}
            >
              <dt
                className={`${
                  usesMobileLedger && !isColophon
                    ? "col-start-2 row-start-1 justify-self-start text-left min-[600px]:col-auto min-[600px]:row-auto"
                    : ""
                } hero-stat-label-rise ${labelSizeClass} ${labelColorClass}`.trim()}
              >
                {item.label}
              </dt>

              <dd
                aria-label={odometer && spec ? item.value : undefined}
                className={`${
                  usesMobileLedger && !isColophon
                    ? "col-start-1 row-start-1 min-[600px]:col-auto min-[600px]:row-auto"
                    : ""
                } m-0 w-full font-semibold tracking-[-0.02em] tabular-nums [text-wrap:balance] ${valueSizeClass} ${valueColorClass} ${
                  !spec && (isColophon || isLedger) ? "hero-stat-year-fade" : isColophon || isLedger ? "hero-stat-value-rise" : ""
                }`.trim()}
              >
                {item.logo ? (
                  <img
                    src={item.logo.src}
                    alt={item.logo.alt}
                    className="h-7 w-auto opacity-90 object-contain"
                  />
                ) : chars && spec ? (
                  <>
                    <span className="sr-only">{item.value}</span>
                    <span
                    aria-hidden="true"
                    data-fact-visual
                    className="inline-flex items-baseline leading-[1.1]"
                  >
                      {chars.map((ch, cIdx) => {
                        const isDigit = ch >= "0" && ch <= "9";
                        if (!isDigit) {
                          return (
                            <span key={cIdx} className="inline-block leading-[1.1]">
                              {ch}
                            </span>
                          );
                        }
                        const targetDigit = Number.parseInt(ch, 10);
                        const startDigit = targetDigit === 0 ? 9 : 0;
                        const revIndex = totalDigits - 1 - digitCursor;
                        digitCursor += 1;
                        return (
                          <span
                            key={cIdx}
                            className="relative inline-block overflow-hidden h-[1.1em] leading-[1.1] align-top"
                          >
                            <span className="invisible block leading-[1.1]">0</span>
                            <span
                              style={
                                {
                                  "--odo-start": startDigit,
                                  "--odo-target": targetDigit,
                                  "--odo-delay": `${revIndex * 60}ms`,
                                  transform: `translate3d(0, calc(-10% * ${targetDigit}), 0)`,
                                } as React.CSSProperties
                              }
                              className="hero-odo-strip absolute left-0 top-0 w-full flex flex-col leading-[1.1]"
                            >
                              {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
                                <span
                                  key={n}
                                  className="h-[1.1em] flex items-center justify-center leading-[1.1]"
                                >
                                  {n}
                                </span>
                              ))}
                            </span>
                          </span>
                        );
                      })}
                    </span>
                  </>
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
    </div>
  );
}
