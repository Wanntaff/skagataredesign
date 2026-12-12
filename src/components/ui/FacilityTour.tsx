"use client";

import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import Eyebrow from "@/components/ui/Eyebrow";
import IndexList from "@/components/ui/IndexList";

export interface FacilityPhoto {
  src: string;
  srcSet?: string;
  alt: string;
  width: number;
  height: number;
  focal?: string;
  credit?: string;
}

export interface FacilityTourItem {
  title: string;
  detail?: string;
  photo?: FacilityPhoto | null;
  photoSlot?: string;
  artDirection?: string;
}

export interface FacilityTourProps {
  id?: string;
  headingId?: string;
  eyebrow?: string;
  heading?: string;
  items: FacilityTourItem[];
  surface?: "light" | "dark";
  background?: "mint" | "ivory";
  className?: string;
}

/**
 * Progressive "guided tour" section replacing icon-headed bullet lists.
 * Automatically switches between:
 * - `tour` (>= 1024px, JS active, and EVERY item has a valid photo): sticky 4:3 stage + left rail indicator
 * - `stack` (< 1024px or no-JS baseline when all photos exist): clean vertical <figure> stack
 * - `index` (when one or more items lack authentic photography): 2-column hairline typographic index with zero placeholders
 */
export default function FacilityTour({
  id = "fasilitas-bengkel",
  headingId = "fasilitas-heading",
  eyebrow,
  heading = "Fasilitas Bengkel & Laboratorium Kejuruan",
  items,
  surface = "light",
  background = "ivory",
  className = "",
}: FacilityTourProps) {
  const allHavePhotos =
    items.length > 0 && items.every((item) => Boolean(item.photo?.src));

  const [isDesktopTour, setIsDesktopTour] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [indicatorY, setIndicatorY] = useState(0);
  const [hasMeasuredIndicator, setHasMeasuredIndicator] = useState(false);
  const [indicatorAnimate, setIndicatorAnimate] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  const railListRef = useRef<HTMLUListElement>(null);
  const itemRefs = useRef<(HTMLLIElement | null)[]>([]);
  const headingRefs = useRef<(HTMLHeadingElement | null)[]>([]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const motionMedia = window.matchMedia("(prefers-reduced-motion: reduce)");
    setPrefersReducedMotion(motionMedia.matches);
    const onMotionChange = (e: MediaQueryListEvent) =>
      setPrefersReducedMotion(e.matches);
    motionMedia.addEventListener("change", onMotionChange);

    if (!allHavePhotos) {
      return () => motionMedia.removeEventListener("change", onMotionChange);
    }

    const desktopMedia = window.matchMedia("(min-width: 1024px)");
    const syncMode = () => setIsDesktopTour(desktopMedia.matches);
    syncMode();
    desktopMedia.addEventListener("change", syncMode);
    return () => {
      motionMedia.removeEventListener("change", onMotionChange);
      desktopMedia.removeEventListener("change", syncMode);
    };
  }, [allHavePhotos]);

  // IntersectionObserver tracks whichever item crosses the viewport center in tour mode
  useEffect(() => {
    if (!allHavePhotos || !isDesktopTour) return;
    const nodes = itemRefs.current.filter(Boolean) as HTMLLIElement[];
    if (nodes.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const idxStr = entry.target.getAttribute("data-tour-index");
            const idx = idxStr ? Number.parseInt(idxStr, 10) : -1;
            if (Number.isFinite(idx) && idx >= 0) {
              setActiveIndex(idx);
            }
          }
        }
      },
      { rootMargin: "-45% 0px -45% 0px", threshold: 0 }
    );

    nodes.forEach((n) => observer.observe(n));
    return () => observer.disconnect();
  }, [allHavePhotos, isDesktopTour, items.length]);

  // Preload the next slide image cleanly as user steps through tour
  useEffect(() => {
    if (!allHavePhotos || !isDesktopTour) return;
    const nextItem = items[(activeIndex + 1) % items.length];
    if (nextItem?.photo?.src && typeof window !== "undefined") {
      const preload = new window.Image();
      preload.src = nextItem.photo.src;
    }
  }, [activeIndex, allHavePhotos, isDesktopTour, items]);

  const recomputeIndicator = (allowTransition: boolean) => {
    const rail = railListRef.current;
    const hEl = headingRefs.current[activeIndex];
    if (!rail || !hEl) return;
    const railRect = rail.getBoundingClientRect();
    const hRect = hEl.getBoundingClientRect();
    // Center 40px indicator vertically with first line (~36px/2 -> align near hRect top + 2px)
    const offset = Math.max(0, Math.round(hRect.top - railRect.top + 2));
    setIndicatorY(offset);
    setHasMeasuredIndicator(true);
    setIndicatorAnimate(allowTransition && !prefersReducedMotion);
  };

  useLayoutEffect(() => {
    if (!allHavePhotos || !isDesktopTour) return;
    recomputeIndicator(hasMeasuredIndicator);
  }, [activeIndex, allHavePhotos, isDesktopTour, prefersReducedMotion]);

  useEffect(() => {
    if (!allHavePhotos || !isDesktopTour) return;
    const rail = railListRef.current;
    const onUpdate = () => recomputeIndicator(false);

    const ro =
      typeof ResizeObserver !== "undefined" && rail
        ? new ResizeObserver(onUpdate)
        : null;
    if (ro && rail) ro.observe(rail);

    if (typeof document !== "undefined" && document.fonts?.ready) {
      document.fonts.ready.then(onUpdate).catch(() => {});
    }
    return () => ro?.disconnect();
  }, [activeIndex, allHavePhotos, isDesktopTour]);

  const handleDotClick = (idx: number) => {
    setActiveIndex(idx);
    const targetEl = itemRefs.current[idx];
    if (!targetEl) return;
    targetEl.scrollIntoView({
      block: "center",
      behavior: prefersReducedMotion ? "auto" : "smooth",
    });
  };

  if (!items || items.length === 0) return null;

  const isDark = surface === "dark";
  const bgClass = isDark
    ? "bg-[var(--surface-dark)] text-[var(--text-dark)] border-[var(--hairline-dark)]"
    : background === "mint"
    ? "bg-[var(--mint-50)] text-[var(--brand-900)] border-[var(--hairline)]"
    : "bg-[var(--ivory-50)] text-[var(--brand-900)] border-[var(--hairline)]";

  const headingColorClass = isDark
    ? "text-[var(--text-dark)]"
    : "text-[var(--brand-900)]";
  const inactiveTitleClass = isDark
    ? "text-[var(--text-2-dark)]"
    : "text-[var(--text-2)]";
  const detailColorClass = isDark
    ? "text-[var(--text-2-dark)]"
    : "text-[var(--text-2)]";
  const hairlineBorderClass = isDark
    ? "border-[var(--hairline-dark)]"
    : "border-[var(--hairline)]";
  const indicatorBgClass = isDark
    ? "bg-[var(--brand-400-dark)]"
    : "bg-[var(--brand-600)]";
  const inactiveDotClass = isDark
    ? "bg-[var(--sage-200-dark)]"
    : "bg-[var(--sage-200)]";

  const activeItem = items[activeIndex] || items[0];

  return (
    <section
      id={id}
      aria-labelledby={headingId}
      className={`py-[clamp(96px,12vw,160px)] border-t-[0.5px] ${bgClass} ${className}`.trim()}
    >
      <div className="max-w-[1200px] mx-auto px-5 sm:px-6">
        <div className="mb-12 lg:mb-16 reveal-up">
          {eyebrow && <Eyebrow surface={surface}>{eyebrow}</Eyebrow>}
          <h2
            id={headingId}
            className={`font-display font-semibold text-[clamp(32px,4.5vw,56px)] leading-[1.08] tracking-[-0.025em] [text-wrap:balance] max-w-[22ch] ${headingColorClass}`}
          >
            {heading}
          </h2>
        </div>

        {/* Mode C: Clean Typographic Index whenever one or more authentic photos are missing */}
        {!allHavePhotos ? (
          <IndexList
            surface={surface}
            columns={2}
            density="roomy"
            asHeading
            items={items}
          />
        ) : (
          <div className="lg:grid lg:grid-cols-12 lg:gap-16 lg:items-start">
            {/* Columns 1-5: Rail list (Tour on >=1024px, Stack baseline below) */}
            <div className="lg:col-span-5">
              <ul
                ref={railListRef}
                role="list"
                data-tour-active={isDesktopTour ? "true" : "false"}
                className={
                  isDesktopTour
                    ? `relative border-l ${hairlineBorderClass} pl-7`
                    : "space-y-14"
                }
              >
                {isDesktopTour && hasMeasuredIndicator && (
                  <span
                    aria-hidden="true"
                    style={{
                      transform: `translateY(${indicatorY}px)`,
                      transition: indicatorAnimate
                        ? "transform 450ms var(--ease-apple)"
                        : "none",
                    }}
                    className={`facility-rail-indicator pointer-events-none absolute -left-[1.5px] top-0 w-[2px] h-[40px] rounded-[2px] will-change-transform ${indicatorBgClass}`}
                  />
                )}

                {items.map((item, idx) => {
                  const isActive = idx === activeIndex;
                  const photo = item.photo!;
                  return (
                    <li
                      key={`${item.title}-${idx}`}
                      ref={(el) => {
                        itemRefs.current[idx] = el;
                      }}
                      data-tour-index={idx}
                      style={{ transitionDelay: `${Math.min(idx, 6) * 60}ms` }}
                      className={`reveal-up ${
                        isDesktopTour
                          ? "min-h-[clamp(240px,42vh,420px)] py-8 flex flex-col justify-start"
                          : ""
                      }`.trim()}
                    >
                      {/* Baseline Stack photo: accessible alt, visible below 1024px or when JS disabled */}
                      <figure
                        className={
                          isDesktopTour
                            ? "hidden m-0"
                            : `m-0 mb-5 aspect-[4/3] w-full rounded-[24px] overflow-hidden border-[0.5px] ${hairlineBorderClass} bg-[var(--bg-alt)]`
                        }
                      >
                        <img
                          src={photo.src}
                          srcSet={photo.srcSet}
                          sizes="(min-width: 1024px) 58vw, 100vw"
                          alt={photo.alt}
                          width={photo.width}
                          height={photo.height}
                          loading="lazy"
                          decoding="async"
                          style={{ objectPosition: photo.focal || "50% 45%" }}
                          className="w-full h-full object-cover"
                        />
                      </figure>

                      <h3
                        ref={(el) => {
                          headingRefs.current[idx] = el;
                        }}
                        className={`font-display font-semibold tracking-[-0.02em] [text-wrap:balance] transition-colors duration-[400ms] ${
                          isDesktopTour
                            ? `text-[clamp(24px,2.6vw,32px)] leading-[1.15] ${
                                isActive ? headingColorClass : inactiveTitleClass
                              }`
                            : `text-[24px] leading-[1.2] ${headingColorClass}`
                        }`}
                      >
                        {item.title}
                      </h3>

                      {item.detail && (
                        <p
                          className={`mt-3 text-[17px] leading-[1.47] max-w-[40ch] ${detailColorClass}`}
                        >
                          {item.detail}
                        </p>
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>

            {/* Columns 6-12: Sticky Stage (rendered only in JS tour mode >=1024px) */}
            {isDesktopTour && (
              <div className="lg:col-span-7 sticky top-[calc(var(--nav-top)+var(--nav-h)+24px)]">
                <div
                  aria-hidden="true"
                  className={`relative w-full aspect-[4/3] max-h-[calc(100svh-var(--nav-top)-var(--nav-h)-96px)] rounded-[32px] border-[0.5px] ${hairlineBorderClass} shadow-[var(--shadow-card)] overflow-hidden bg-[var(--bg-alt)]`}
                >
                  {items.map((item, idx) => {
                    const photo = item.photo!;
                    const isActive = idx === activeIndex;
                    return (
                      <img
                        key={`${photo.src}-${idx}`}
                        src={photo.src}
                        srcSet={photo.srcSet}
                        sizes="(min-width: 1024px) 58vw, 100vw"
                        alt=""
                        width={photo.width}
                        height={photo.height}
                        loading="lazy"
                        decoding="async"
                        style={{ objectPosition: photo.focal || "50% 45%" }}
                        className={`absolute inset-0 w-full h-full object-cover ${
                          prefersReducedMotion
                            ? ""
                            : "transition-opacity duration-500"
                        } ${isActive ? "opacity-100" : "opacity-0"}`}
                      />
                    );
                  })}
                </div>

                <div className="mt-4 flex items-center justify-between gap-4">
                  <div
                    role="group"
                    aria-label="Pilih foto fasilitas"
                    className="flex items-center gap-0.5 -ml-3"
                  >
                    {items.map((item, idx) => {
                      const isActive = idx === activeIndex;
                      return (
                        <button
                          key={`dot-${idx}`}
                          type="button"
                          onClick={() => handleDotClick(idx)}
                          aria-label={`Tampilkan ${item.title}`}
                          aria-current={isActive ? "true" : undefined}
                          className={`min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 ${
                            isDark
                              ? "focus-visible:outline-[var(--brand-400-dark)]"
                              : "focus-visible:outline-[var(--brand-600)]"
                          }`}
                        >
                          <span
                            aria-hidden="true"
                            className={`w-2 h-2 rounded-full transition-colors duration-200 ${
                              isActive ? indicatorBgClass : inactiveDotClass
                            }`}
                          />
                        </button>
                      );
                    })}
                  </div>

                  {activeItem?.photo?.credit && (
                    <span className={`text-[12px] ${detailColorClass}`}>
                      {activeItem.photo.credit}
                    </span>
                  )}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
