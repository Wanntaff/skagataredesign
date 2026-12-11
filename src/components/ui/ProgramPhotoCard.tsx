"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

export type ProgramPhotoCardVariant = "editorial" | "archive" | "overlay-label";

export interface ProgramPhotoCardProps {
  src: string;
  alt: string;
  title: string;
  eyebrow?: string;
  meta?: string;
  description?: string;
  variant?: ProgramPhotoCardVariant;
  /** Text-only pill shown exclusively for `overlay-label` fallback (no icons). */
  overlayLabel?: string;
  /** Archive year displayed alongside `Arsip Skagata · [tahun]`. */
  year?: string | number;
  /** Optional photo credit line shown under archive metadata. */
  credit?: string;
  /** CSS object-position value (e.g. "50% 40%"). */
  focalPoint?: string;
  /** Renders a trailing circular arrow indicator that nudges 4px on hover. */
  showArrow?: boolean;
  /** Makes the entire card one focusable navigation link (no nested controls). */
  href?: string;
  /** Makes the entire card one focusable button (e.g. to open a lightbox). */
  onClick?: () => void;
  ariaLabel?: string;
  sizes?: string;
  priority?: boolean;
  reveal?: boolean;
  /** Art direction specification when a higher-resolution source replacement is needed. */
  artDirection?: string;
  fallbackSrc?: string;
  className?: string;
  style?: React.CSSProperties;
}

function buildResponsiveSrcSet(src: string): string | undefined {
  const match = src.match(/^(\/media\/school\/[^/]+)\.webp$/);
  if (!match || match[1].endsWith("-480")) return undefined;
  return `${match[1]}-480.webp 480w, ${src} 1080w`;
}

export default function ProgramPhotoCard({
  src,
  alt,
  title,
  eyebrow = "Suasana praktik kejuruan",
  meta = "STM 2 Jetis \u00B7 Sejak 1952",
  description,
  variant = "editorial",
  overlayLabel,
  year,
  credit,
  focalPoint = "50% 45%",
  showArrow = false,
  href,
  onClick,
  ariaLabel,
  sizes = "(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 420px",
  priority = false,
  reveal = true,
  artDirection,
  fallbackSrc = "/media/school/gerbang.webp",
  className = "",
  style,
}: ProgramPhotoCardProps) {
  const srcSet = buildResponsiveSrcSet(src);
  const resolvedMeta = meta || "STM 2 Jetis \u00B7 Sejak 1952";

  const figureContent = (
    <figure className="flex flex-col h-full m-0">
      {/* 1. Image area: clean 3:2 (4:3 mobile), zero dark overlays or icon pills */}
      <div
        data-art-direction={artDirection}
        className="relative w-full aspect-[4/3] sm:aspect-[3/2] overflow-hidden bg-[var(--bg-alt)] rounded-t-[28px] shrink-0"
      >
        <img
          src={src}
          srcSet={srcSet}
          sizes={srcSet ? sizes : undefined}
          alt={alt}
          width={900}
          height={600}
          loading={priority ? "eager" : "lazy"}
          fetchPriority={priority ? "high" : undefined}
          decoding={priority ? "sync" : "async"}
          style={{ objectPosition: focalPoint }}
          onError={(e) => {
            if (e.currentTarget.src.includes(fallbackSrc)) return;
            e.currentTarget.removeAttribute("srcset");
            e.currentTarget.src = fallbackSrc;
          }}
          className="w-full h-full object-cover transition-transform duration-[600ms] ease-apple group-hover:scale-[1.03] motion-reduce:transform-none motion-reduce:transition-none"
        />

        {variant === "overlay-label" && overlayLabel && (
          <span className="absolute top-4 left-4 liquid-glass px-3.5 py-1.5 rounded-full text-[13px] font-medium leading-none text-[var(--text)] shadow-[var(--shadow-sm)]">
            {overlayLabel}
          </span>
        )}
      </div>

      {/* 2. Calm editorial caption box below the image */}
      <figcaption className="p-6 sm:p-7 bg-[var(--surface)] flex-1 flex flex-col justify-between">
        <div>
          {eyebrow && (
            <span className="block text-[13px] sm:text-[14px] font-semibold leading-[1.35] text-[var(--brand-ink)] mb-1.5">
              {eyebrow}
            </span>
          )}

          <h3 className="font-semibold text-[22px] sm:text-[24px] leading-[1.2] tracking-[-0.02em] text-[var(--text)] line-clamp-2 group-hover:text-[var(--brand-ink)] transition-colors duration-200">
            {title}
          </h3>

          {description && (
            <p className="mt-2.5 text-[14px] leading-[1.47] text-[var(--text-secondary)] line-clamp-3">
              {description}
            </p>
          )}
        </div>

        {/* Footer Metadata / Archive Hairline */}
        {variant === "archive" ? (
          <div className="mt-5 pt-4 space-y-2 border-t border-[var(--hairline)]">
            <div
              aria-hidden="true"
              className="w-6 h-[2px] rounded-full bg-[var(--gold-500)]"
            />
            <div className="flex items-center justify-between gap-3">
              <div className="space-y-0.5">
                <p className="text-[13px] leading-[1.4] text-[var(--text-secondary)]">
                  Arsip Skagata{year ? ` \u00B7 ${year}` : ""}
                </p>
                {credit && (
                  <p className="text-[12px] leading-[1.35] text-[var(--text-secondary)]">
                    {credit}
                  </p>
                )}
              </div>

              {showArrow && (
                <span
                  aria-hidden="true"
                  className="w-11 h-11 rounded-full bg-[var(--surface-secondary)] hairline-border text-[var(--text)] flex items-center justify-center shrink-0 transition-transform duration-200 ease-apple group-hover:translate-x-1 motion-reduce:transform-none"
                >
                  <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
                </span>
              )}
            </div>
          </div>
        ) : (
          <div className="mt-5 pt-4 border-t border-[var(--hairline)] flex items-center justify-between gap-3">
            <span className="text-[14px] leading-[1.4] text-[var(--text-secondary)]">
              {resolvedMeta}
            </span>

            {showArrow && (
              <span
                aria-hidden="true"
                className="w-11 h-11 rounded-full bg-[var(--surface-secondary)] hairline-border text-[var(--text)] flex items-center justify-center shrink-0 transition-transform duration-200 ease-apple group-hover:translate-x-1 motion-reduce:transform-none"
              >
                <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
              </span>
            )}
          </div>
        )}
      </figcaption>
    </figure>
  );

  const shellClass = `group block w-full text-left rounded-[28px] bg-[var(--surface)] hairline-border shadow-[var(--shadow-card)] hover:shadow-[var(--shadow-float)] hover:-translate-y-1 active:scale-[0.99] overflow-hidden focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--brand-ink)] focus-visible:outline-offset-2 motion-reduce:transform-none motion-reduce:transition-none ${
    reveal ? "reveal-up reveal-card" : "transition-[transform,box-shadow] duration-200 ease-apple"
  } ${className}`;

  if (href) {
    return (
      <Link
        href={href}
        aria-label={ariaLabel || title}
        style={style}
        className={shellClass}
      >
        {figureContent}
      </Link>
    );
  }

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        aria-label={ariaLabel || `Lihat detail: ${title}`}
        style={style}
        className={shellClass}
      >
        {figureContent}
      </button>
    );
  }

  return (
    <div style={style} className={shellClass}>
      {figureContent}
    </div>
  );
}
