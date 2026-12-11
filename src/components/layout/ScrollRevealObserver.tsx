"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

const REVEAL_SELECTOR =
  ".reveal-up:not(.revealed), .reveal-down:not(.revealed), .reveal-left:not(.revealed), .reveal-right:not(.revealed), .reveal-zoom:not(.revealed), .reveal-scale:not(.revealed), .reveal-pop:not(.revealed)";

const ALL_REVEAL_SELECTOR =
  ".reveal-up, .reveal-down, .reveal-left, .reveal-right, .reveal-zoom, .reveal-scale, .reveal-pop";

export default function ScrollRevealObserver() {
  const pathname = usePathname();

  useEffect(() => {
    if (typeof window === "undefined") return;

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    document.documentElement.classList.add("reveal-ready");

    let observer: IntersectionObserver | null = null;
    let mutationObserver: MutationObserver | null = null;
    let frameId: number | null = null;
    const settleTimers: number[] = [];

    const markRevealed = (el: HTMLElement, instant = false) => {
      if (el.classList.contains("revealed")) return;
      el.classList.add("revealed");

      if (prefersReduced || instant) {
        el.classList.add("reveal-settled");
        return;
      }

      let settled = false;
      const onEnd = (e: TransitionEvent) => {
        if (
          e.target === el &&
          (e.propertyName === "transform" || e.propertyName === "opacity")
        ) {
          settle();
        }
      };
      const settle = () => {
        if (settled) return;
        settled = true;
        el.classList.add("reveal-settled");
        el.removeEventListener("transitionend", onEnd);
      };

      el.addEventListener("transitionend", onEnd);
      const timerId = window.setTimeout(settle, 1250);
      settleTimers.push(timerId);
    };

    const revealVisibleOrPassed = () => {
      const vh = window.innerHeight || 800;
      const targets = document.querySelectorAll<HTMLElement>(REVEAL_SELECTOR);

      targets.forEach((el) => {
        const rect = el.getBoundingClientRect();
        // If already scrolled well above viewport (anchor jump/back-nav), settle immediately
        if (rect.bottom < 0) {
          markRevealed(el, true);
          return;
        }
        if (rect.top <= vh * 0.92) {
          markRevealed(el, prefersReduced);
        }
      });
    };

    const setupObserver = () => {
      try {
        if (prefersReduced) {
          document
            .querySelectorAll<HTMLElement>(ALL_REVEAL_SELECTOR)
            .forEach((el) => markRevealed(el, true));
          return;
        }

        revealVisibleOrPassed();

        const remaining = document.querySelectorAll<HTMLElement>(REVEAL_SELECTOR);
        if (remaining.length === 0) return;

        if (!("IntersectionObserver" in window)) {
          remaining.forEach((el) => markRevealed(el, true));
          return;
        }

        if (!observer) {
          observer = new IntersectionObserver(
            (entries, obs) => {
              const vh = window.innerHeight || 800;
              entries.forEach((entry) => {
                if (
                  entry.isIntersecting ||
                  entry.boundingClientRect.top <= vh * 0.92
                ) {
                  markRevealed(entry.target as HTMLElement);
                  obs.unobserve(entry.target);
                }
              });
            },
            {
              root: null,
              rootMargin: "0px 0px -8% 0px",
              threshold: 0.04,
            }
          );
        }

        remaining.forEach((el) => observer!.observe(el));
      } catch {
        document
          .querySelectorAll<HTMLElement>(ALL_REVEAL_SELECTOR)
          .forEach((el) => markRevealed(el, true));
      }
    };

    const scheduleSetup = () => {
      if (frameId !== null) return;
      frameId = window.requestAnimationFrame(() => {
        frameId = null;
        setupObserver();
      });
    };

    setupObserver();
    const t1 = window.setTimeout(scheduleSetup, 120);
    const t2 = window.setTimeout(scheduleSetup, 500);

    const contentRoot = document.getElementById("main-content");
    if (contentRoot && typeof MutationObserver !== "undefined") {
      mutationObserver = new MutationObserver(() => scheduleSetup());
      mutationObserver.observe(contentRoot, { childList: true, subtree: true });
    }

    window.addEventListener("scroll", revealVisibleOrPassed, { passive: true });
    window.addEventListener("resize", revealVisibleOrPassed, { passive: true });
    window.addEventListener("skagata_cms_updated", scheduleSetup);

    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      settleTimers.forEach((id) => window.clearTimeout(id));
      window.removeEventListener("scroll", revealVisibleOrPassed);
      window.removeEventListener("resize", revealVisibleOrPassed);
      window.removeEventListener("skagata_cms_updated", scheduleSetup);
      if (frameId !== null) window.cancelAnimationFrame(frameId);
      if (observer) observer.disconnect();
      if (mutationObserver) mutationObserver.disconnect();
    };
  }, [pathname]);

  return null;
}
