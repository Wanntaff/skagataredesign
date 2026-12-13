"use client";

import React, { useState, useEffect, useLayoutEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { X } from "lucide-react";

interface SkagataPetCompanionProps {
  onOpenChat: () => void;
  botName?: string;
}

const SESSION_GREETING_KEY = "skagata_gata_greeted";

export default function SkagataPetCompanion({
  onOpenChat,
  botName = "Si Gata",
}: SkagataPetCompanionProps) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const greetingRef = useRef<HTMLDivElement>(null);
  const nudgeYRef = useRef<number>(0);
  const pathname = usePathname();
  const [pupilOffset, setPupilOffset] = useState({ x: 0, y: 0 });
  const [isBlinking, setIsBlinking] = useState(false);
  const [showGreeting, setShowGreeting] = useState(false);
  const [stickyBarActive, setStickyBarActive] = useState(false);
  const [isMobileOrTablet, setIsMobileOrTablet] = useState(
    () => typeof window !== "undefined" && window.innerWidth < 900
  );
  const [heroCtaInView, setHeroCtaInView] = useState(
    () => (pathname === "/" || pathname === "/preview-hero") && typeof window !== "undefined" && window.scrollY < 120
  );
  const [hasHeroCtaTarget, setHasHeroCtaTarget] = useState(
    pathname === "/" || pathname === "/preview-hero"
  );
  const [greetingOverlapHidden, setGreetingOverlapHidden] = useState(false);
  const [isTriggerFocused, setIsTriggerFocused] = useState(false);

  const isMascotHidden = isMobileOrTablet && hasHeroCtaTarget && heroCtaInView && !isTriggerFocused;
  const isMascotVisible = !isMascotHidden;

  // Observe Hero primary CTA on < 900px so mascot is hidden while primary CTA is in view
  useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia("(max-width: 899px)");
    const updateViewport = () => setIsMobileOrTablet(mq.matches);
    updateViewport();
    mq.addEventListener("change", updateViewport);
    return () => mq.removeEventListener("change", updateViewport);
  }, []);

  useLayoutEffect(() => {
    if (typeof window === "undefined") return;
    const ctaEl = document.querySelector<HTMLElement>("[data-hero-primary-cta]");
    if (!ctaEl || !isMobileOrTablet) {
      setHasHeroCtaTarget(false);
      setHeroCtaInView(false);
      return;
    }

    setHasHeroCtaTarget(true);
    const checkInitial = () => {
      const r = ctaEl.getBoundingClientRect();
      const wrapEl = ctaEl.closest<HTMLElement>("[data-hero-cta-wrap]") || ctaEl;
      const op = parseFloat(window.getComputedStyle(wrapEl).opacity);
      const visible = r.bottom > 0 && r.top < window.innerHeight && op > 0.15;
      setHeroCtaInView(visible);
    };
    checkInitial();

    const observer = new IntersectionObserver(
      () => {
        checkInitial();
      },
      { threshold: 0.01 }
    );
    observer.observe(ctaEl);
    window.addEventListener("scroll", checkInitial, { passive: true });
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", checkInitial);
    };
  }, [pathname, isMobileOrTablet]);

  // Mascot collision avoidance: rAF-throttled rect check on scroll & resize keeping >=12px clearance using transform only
  useLayoutEffect(() => {
    if (typeof window === "undefined") return;
    let rafId: number | null = null;

    const resolveCollisions = () => {
      rafId = null;
      const wrapperEl = wrapperRef.current;
      const btnEl = triggerRef.current;
      if (!wrapperEl || !btnEl) return;

      const prevNudge = nudgeYRef.current;
      const btnRect = btnEl.getBoundingClientRect();
      // Compute un-nudged resting viewport bounds of the fixed mascot button
      const baseTop = btnRect.top + prevNudge;
      const baseBottom = btnRect.bottom + prevNudge;
      const baseLeft = btnRect.left;
      const baseRight = btnRect.right;

      const clearance = 12;
      const navEl = document.querySelector<HTMLElement>(".nav-bar-pill");
      const minAllowedTop = (navEl ? navEl.getBoundingClientRect().bottom : 80) + clearance;

      const intervals: Array<{ top: number; bottom: number }> = [];
      const bubbleIntervals: Array<{ left: number; right: number; top: number; bottom: number }> = [];
      const selector = [
        "[data-hero-video-control] button",
        "[data-hero-video-control] a",
        "[data-hero-primary-cta]",
        "[data-hero-stats] dd",
        "[data-hero-stats] dt",
        "[data-hero-caption]",
        "[data-hero-partners] li",
        "[data-hero-partners] p",
        "main a[href]:not(:has(h2,h3,p))",
        "main button",
        "main h1",
        "main h2",
        "main h3",
        "main p",
        "main figcaption",
        "footer a[href]",
        "footer button",
      ].join(",");

      const textTagSet = new Set(["P", "H1", "H2", "H3", "FIGCAPTION", "DD", "DT"]);
      const candidates = document.querySelectorAll<HTMLElement>(selector);
      for (let i = 0; i < candidates.length; i++) {
        const el = candidates[i];
        if (wrapperEl.contains(el)) continue;
        const style = window.getComputedStyle(el);
        if (style.display === "none" || style.visibility === "hidden" || style.position === "fixed") {
          continue;
        }

        let r = el.getBoundingClientRect();
        if (textTagSet.has(el.tagName) && el.firstChild) {
          try {
            const range = document.createRange();
            range.selectNodeContents(el);
            const rr = range.getBoundingClientRect();
            if (rr.width > 0 && rr.height > 0) r = rr;
          } catch {}
        }
        if (r.width <= 0 || r.height <= 0) continue;
        bubbleIntervals.push({ left: r.left, right: r.right, top: r.top, bottom: r.bottom });

        // Skip anything completely outside horizontal mascot column (+/-12px)
        if (r.right < baseLeft - clearance || r.left > baseRight + clearance) {
          continue;
        }
        // Skip anything already outside possible vertical collision band
        if (r.bottom < minAllowedTop - clearance || r.top > baseBottom + clearance) {
          continue;
        }
        intervals.push({ top: r.top - clearance, bottom: r.bottom + clearance });
      }

      // Sort forbidden vertical bands descending by bottom edge so upward greedy push stays minimal
      intervals.sort((a, b) => b.bottom - a.bottom);

      let nudge = 0;
      let candTop = baseTop;
      let candBottom = baseBottom;
      for (let i = 0; i < intervals.length; i++) {
        const iv = intervals[i];
        if (candBottom > iv.top && candTop < iv.bottom) {
          const nextNudge = baseBottom - iv.top;
          if (nextNudge > nudge) {
            nudge = Math.min(nextNudge, Math.max(0, baseTop - minAllowedTop));
            candTop = baseTop - nudge;
            candBottom = baseBottom - nudge;
          }
        }
      }

      const rounded = Math.ceil(nudge);
      if (rounded !== prevNudge) {
        nudgeYRef.current = rounded;
        wrapperEl.style.transform = rounded > 0 ? `translate3d(0, -${rounded}px, 0)` : "";
        wrapperEl.setAttribute("data-mascot-nudge", String(rounded));
      }

      // Prevent greeting bubble from ever overlapping text or controls on any viewport
      const greetEl = greetingRef.current;
      if (greetEl) {
        const gR = greetEl.getBoundingClientRect();
        const collidesGreeting = bubbleIntervals.some(
          (b) =>
            !(
              gR.right < b.left - 8 ||
              gR.left > b.right + 8 ||
              gR.bottom < b.top - 8 ||
              gR.top > b.bottom + 8
            )
        );
        setGreetingOverlapHidden(collidesGreeting);
      }
    };

    const scheduleResolve = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(resolveCollisions);
    };

    resolveCollisions();
    window.addEventListener("scroll", scheduleResolve, { passive: true });
    window.addEventListener("resize", scheduleResolve, { passive: true });
    const mainEl = document.querySelector("main");
    mainEl?.addEventListener("transitionend", scheduleResolve, { passive: true });
    mainEl?.addEventListener("animationend", scheduleResolve, { passive: true });
    if (document.fonts?.ready) {
      document.fonts.ready.then(scheduleResolve).catch(() => {});
    }

    return () => {
      window.removeEventListener("scroll", scheduleResolve);
      window.removeEventListener("resize", scheduleResolve);
      mainEl?.removeEventListener("transitionend", scheduleResolve);
      mainEl?.removeEventListener("animationend", scheduleResolve);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, [pathname, stickyBarActive, showGreeting, isMascotVisible]);

  // Homepage (<900px) uses no sticky SPMB bottom bar; keep sticky bar clearance only on subpages
  useEffect(() => {
    if (pathname === "/" || pathname === "/preview-hero") {
      setStickyBarActive(false);
      return;
    }
    setStickyBarActive(true);
  }, [pathname]);

  // Show greeting bubble once per browser session ~6s AFTER the mascot FIRST becomes visible
  useEffect(() => {
    if (!isMascotVisible) return;
    try {
      if (sessionStorage.getItem(SESSION_GREETING_KEY)) {
        return;
      }
    } catch {}

    const showTimer = window.setTimeout(() => {
      try {
        sessionStorage.setItem(SESSION_GREETING_KEY, "1");
      } catch {}
      setShowGreeting(true);
    }, 6000);

    return () => window.clearTimeout(showTimer);
  }, [isMascotVisible]);

  // Subtle eye tracking on desktop only when reduced-motion is off
  useEffect(() => {
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (motionQuery.matches) return;

    let rAFId: number | null = null;
    const handleMouseMove = (e: MouseEvent) => {
      if (rAFId) return;
      rAFId = window.requestAnimationFrame(() => {
        rAFId = null;
        if (!triggerRef.current) return;
        const rect = triggerRef.current.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const dx = e.clientX - cx;
        const dy = e.clientY - cy;
        const angle = Math.atan2(dy, dx);
        const travel = Math.min(3.2, Math.hypot(dx, dy) / 55);
        setPupilOffset({
          x: Math.cos(angle) * travel,
          y: Math.sin(angle) * travel,
        });
      });
    };

    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    const blinkInterval = window.setInterval(() => {
      setIsBlinking(true);
      window.setTimeout(() => setIsBlinking(false), 160);
    }, 5200);

    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      if (rAFId) window.cancelAnimationFrame(rAFId);
      window.clearInterval(blinkInterval);
    };
  }, []);

  const dismissGreeting = (e: React.MouseEvent) => {
    e.stopPropagation();
    setShowGreeting(false);
    try {
      sessionStorage.setItem(SESSION_GREETING_KEY, "1");
    } catch {}
  };

  return (
    <div
      ref={wrapperRef}
      data-mascot-wrapper
      data-mascot-hidden={isMascotHidden ? "true" : "false"}
      className={`fixed right-4 min-[900px]:right-6 z-40 flex flex-col items-end gap-2.5 pointer-events-none transition-[bottom] duration-300 ease-apple ${
        stickyBarActive
          ? "bottom-[calc(68px+env(safe-area-inset-bottom))] md:bottom-6"
          : "bottom-[max(16px,calc(env(safe-area-inset-bottom)+12px))] min-[900px]:bottom-6"
      }`}
    >
      {/* Once-per-session Dismissible Greeting Bubble (rendered only when non-overlapping & after mascot becomes visible) */}
      {showGreeting && isMascotVisible && !greetingOverlapHidden && (
        <div
          ref={greetingRef}
          role="status"
          aria-live="polite"
          className="pointer-events-auto relative max-w-[224px] p-3.5 pr-9 rounded-[20px] liquid-glass liquid-glass-scrolled shadow-[var(--shadow-float)] text-[var(--text)] animate-fadeIn"
        >
          <button
            type="button"
            onClick={dismissGreeting}
            aria-label="Tutup pesan sapaan"
            className="absolute top-1.5 right-1.5 w-8 h-8 rounded-full hover:bg-[var(--hairline)] text-[var(--text-secondary)] hover:text-[var(--text)] flex items-center justify-center transition-colors"
          >
            <X className="w-3.5 h-3.5" strokeWidth={1.5} aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => {
              setShowGreeting(false);
              onOpenChat();
            }}
            className="text-left block w-full"
          >
            <span className="text-[12px] font-semibold text-[var(--brand-ink)] block">
              {botName}
            </span>
            <p className="mt-0.5 text-[13px] leading-[1.4] text-[var(--text)]">
              Ada pertanyaan soal SPMB 2026 atau 8 program keahlian?
            </p>
          </button>
        </div>
      )}

      {/* Compact Circular Liquid Glass Trigger (48px on phone/tablet, 56px on desktop) */}
      <div
        className={`relative group flex items-center transition-[opacity,transform] duration-200 ease-apple focus-within:opacity-100 focus-within:scale-100 focus-within:pointer-events-auto ${
          isMascotHidden
            ? "opacity-0 scale-90 pointer-events-none"
            : "opacity-100 scale-100 pointer-events-auto"
        }`}
      >
        <span
          role="tooltip"
          className="hidden sm:block pointer-events-none absolute right-[calc(100%+10px)] top-1/2 -translate-y-1/2 px-3 py-1.5 rounded-full liquid-glass shadow-[var(--shadow-sm)] text-[12px] font-medium text-[var(--text)] whitespace-nowrap opacity-0 translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 group-focus-within:opacity-100 group-focus-within:translate-x-0 transition-all duration-200"
        >
          Tanya {botName}
        </span>

        <button
          ref={triggerRef}
          type="button"
          onFocus={() => setIsTriggerFocused(true)}
          onBlur={() => setIsTriggerFocused(false)}
          onClick={() => {
            setShowGreeting(false);
            onOpenChat();
          }}
          aria-label={`Buka asisten obrolan ${botName}`}
          title={`Klik untuk bertanya kepada ${botName}`}
          className="w-12 h-12 min-[900px]:w-14 min-[900px]:h-14 rounded-full liquid-glass liquid-glass-scrolled shadow-[var(--shadow-float)] flex items-center justify-center p-1.5 hover:scale-105 active:scale-[0.96] transition-transform duration-200 ease-apple"
        >
          <svg
            viewBox="0 0 100 100"
            className="w-full h-full"
            aria-hidden="true"
          >
            {/* Baret Taruna Skagata */}
            <path
              d="M 20 28 C 16 17, 30 9, 50 9 C 68 9, 84 15, 82 24 C 81 29, 70 29, 58 26 C 46 22, 30 24, 20 28 Z"
              fill="#00643F"
            />
            <path
              d="M 23 28 Q 50 23 76 28"
              stroke="#13221C"
              strokeWidth="2.5"
              strokeLinecap="round"
              fill="none"
            />
            {/* Minimalist Head & Visor */}
            <rect
              x="21"
              y="26"
              width="58"
              height="56"
              rx="24"
              fill="#FFFFFF"
              stroke="#007D50"
              strokeWidth="2.5"
            />
            <rect
              x="29"
              y="37"
              width="42"
              height="26"
              rx="11"
              fill="#13221C"
            />
            {/* Eyes */}
            <g
              style={{
                transformOrigin: "50px 50px",
                transform: isBlinking ? "scaleY(0.12)" : "scaleY(1)",
                transition: "transform 140ms ease-in-out",
              }}
            >
              <circle
                cx={41 + pupilOffset.x}
                cy={49 + pupilOffset.y}
                r="4.2"
                fill="#02AB68"
              />
              <circle
                cx={59 + pupilOffset.x}
                cy={49 + pupilOffset.y}
                r="4.2"
                fill="#02AB68"
              />
            </g>
            {/* Gold Micro Shield Accent on Baret */}
            <circle cx="37" cy="18" r="3" fill="#E7B416" />
          </svg>
        </button>
      </div>
    </div>
  );
}
