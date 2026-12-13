"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

const LINE_HEIGHT_PX = 40;
const DAMPING_DECAY = 11.5;
const STOP_THRESHOLD_PX = 0.45;
const MAX_STEP_DT = 0.05;
const RESET_KEY_CODES = new Set([
  "ArrowUp",
  "ArrowDown",
  "PageUp",
  "PageDown",
  "Home",
  "End",
  "Space",
  " ",
]);

function normalizeWheelDelta(event: WheelEvent): number {
  if (event.deltaMode === 1) return event.deltaY * LINE_HEIGHT_PX;
  if (event.deltaMode === 2) return event.deltaY * window.innerHeight * 0.85;
  return event.deltaY;
}

function hasScrollableAncestor(target: EventTarget | null, deltaY: number): boolean {
  let node = target instanceof HTMLElement ? target : null;
  while (node && node !== document.documentElement && node !== document.body) {
    if (node.dataset.lenisPrevent !== undefined || node.dataset.smoothScrollPrevent !== undefined) {
      return true;
    }
    const style = window.getComputedStyle(node);
    const overflowY = style.overflowY;
    if ((overflowY === "auto" || overflowY === "scroll") && node.scrollHeight > node.clientHeight + 1) {
      const atTop = node.scrollTop <= 1;
      const atBottom = node.scrollTop + node.clientHeight >= node.scrollHeight - 1;
      if ((deltaY < 0 && !atTop) || (deltaY > 0 && !atBottom)) {
        return true;
      }
    }
    node = node.parentElement;
  }
  return false;
}

/**
 * Ultra-lightweight, native-scrollY inertial wheel damper.
 * Leaves touch momentum, keyboard navigation, scrollbars, Playwright scrollTo,
 * position: sticky, and CSS animation-timeline: scroll() 100% intact.
 */
export default function SmoothScrollController() {
  const pathname = usePathname();

  useEffect(() => {
    if (typeof window === "undefined") return;

    const mqReduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const mqSaveData = (navigator as unknown as { connection?: { saveData?: boolean } }).connection;

    let rafId: number | null = null;
    let currentY = window.scrollY;
    let targetY = window.scrollY;
    let lastTs = 0;
    let internalScrollFlag = false;
    let enabled = false;

    const checkEnabled = () => {
      const htmlEl = document.documentElement;
      const devP = new URLSearchParams(window.location.search).get("p");
      const next =
        !mqReduced.matches &&
        !mqSaveData?.saveData &&
        !htmlEl.classList.contains("motion-lite") &&
        devP === null;
      enabled = next;
      if (!next) {
        stopAndSync();
      }
    };

    const stopAndSync = () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
      lastTs = 0;
      currentY = window.scrollY;
      targetY = window.scrollY;
    };

    const step = (now: number) => {
      if (!enabled) {
        stopAndSync();
        return;
      }
      if (!lastTs) lastTs = now;
      const dt = Math.min(MAX_STEP_DT, Math.max(0.001, (now - lastTs) / 1000));
      lastTs = now;

      const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
      targetY = Math.max(0, Math.min(maxScroll, targetY));

      const diff = targetY - currentY;
      if (Math.abs(diff) <= STOP_THRESHOLD_PX) {
        currentY = targetY;
        internalScrollFlag = true;
        window.scrollTo({ top: currentY, behavior: "instant" as ScrollBehavior });
        window.requestAnimationFrame(() => {
          internalScrollFlag = false;
        });
        rafId = null;
        lastTs = 0;
        return;
      }

      const factor = 1 - Math.exp(-DAMPING_DECAY * dt);
      currentY += diff * factor;

      internalScrollFlag = true;
      window.scrollTo({ top: currentY, behavior: "instant" as ScrollBehavior });
      window.requestAnimationFrame(() => {
        internalScrollFlag = false;
      });

      rafId = window.requestAnimationFrame(step);
    };

    const onWheel = (event: WheelEvent) => {
      if (!enabled) return;
      if (event.ctrlKey || event.defaultPrevented) return;
      if (document.body.style.overflow === "hidden") return;
      if (Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;

      const delta = normalizeWheelDelta(event);
      if (!Number.isFinite(delta) || Math.abs(delta) < 0.01) return;
      if (hasScrollableAncestor(event.target, delta)) return;

      event.preventDefault();

      if (rafId === null) {
        currentY = window.scrollY;
        targetY = window.scrollY;
      }

      const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
      targetY = Math.max(0, Math.min(maxScroll, targetY + delta));

      if (rafId === null) {
        lastTs = 0;
        rafId = window.requestAnimationFrame(step);
      }
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (RESET_KEY_CODES.has(event.code) || RESET_KEY_CODES.has(event.key)) {
        stopAndSync();
      }
    };

    const onExternalScroll = () => {
      if (internalScrollFlag) return;
      if (rafId !== null) {
        stopAndSync();
      } else {
        currentY = window.scrollY;
        targetY = window.scrollY;
      }
    };

    checkEnabled();

    const classObserver = new MutationObserver(checkEnabled);
    classObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });

    mqReduced.addEventListener("change", checkEnabled);
    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("touchstart", stopAndSync, { passive: true });
    window.addEventListener("pointerdown", stopAndSync, { passive: true });
    window.addEventListener("keydown", onKeyDown, { passive: true });
    window.addEventListener("resize", stopAndSync, { passive: true });
    window.addEventListener("hashchange", stopAndSync, { passive: true });
    window.addEventListener("scroll", onExternalScroll, { passive: true });

    return () => {
      stopAndSync();
      classObserver.disconnect();
      mqReduced.removeEventListener("change", checkEnabled);
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("touchstart", stopAndSync);
      window.removeEventListener("pointerdown", stopAndSync);
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("resize", stopAndSync);
      window.removeEventListener("hashchange", stopAndSync);
      window.removeEventListener("scroll", onExternalScroll);
    };
  }, [pathname]);

  return null;
}
