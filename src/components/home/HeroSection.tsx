"use client";

import React, {
  useState,
  useEffect,
  useLayoutEffect,
  useRef,
  useCallback,
  useMemo,
} from "react";
import Link from "next/link";
import { Play, Pause, X, ExternalLink } from "lucide-react";
import { useCMS } from "@/lib/store";
import Eyebrow from "@/components/ui/Eyebrow";
import FactList, { FactItem } from "@/components/ui/FactList";
import {
  heroPhoto,
  heroMobileMotion,
  HeroPhotoConfig,
  HeroSilhouetteMode,
  hasValidHeroPhoto,
  validateHeroPhoto,
} from "@/lib/heroMedia";

export interface HeroSectionProps {
  surface?: "light" | "dark";
  headingId?: string;
  photoConfig?: HeroPhotoConfig | null;
  silhouetteOverride?: HeroSilhouetteMode;
  forceTypographic?: boolean;
  /** Preview-only: bypass portrait asset to exercise landscape fallback on phones */
  disablePortraitFallback?: boolean;
  /** Preview-only: force motion-lite degraded state */
  forceMotionLite?: boolean;
  /** Preview-only: force reduced-motion static state */
  forceReducedMotion?: boolean;
  /** Preview-only: force short screen (<700svh) action row layout */
  forceShortScreen?: boolean;
  /** Preview-only: force short landscape static stack */
  forceLandscapeStack?: boolean;
  /** Optional replay counter for dev preview story */
  introTriggerKey?: number;
  /** First downstream section (placed directly inside Cover Sheet after DUDIKA partners) */
  children?: React.ReactNode;
}

const DUDIKA_PARTNERS = [
  "MODENA Technical School",
  "Penyaluran Teknisi Jepang",
  "LSP P1 BNSP",
] as const;

export default function HeroSection({
  surface = "light",
  headingId = "hero-heading",
  photoConfig = heroPhoto,
  silhouetteOverride,
  forceTypographic = false,
  disablePortraitFallback = false,
  forceMotionLite = false,
  forceReducedMotion = false,
  forceShortScreen = false,
  forceLandscapeStack = false,
  introTriggerKey,
  children,
}: HeroSectionProps) {
  const { activeVideoId, schoolInfo, majors } = useCMS();
  const videoId = activeVideoId || "tJhzVg7Nq4g";

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalEmbedLoaded, setModalEmbedLoaded] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(forceReducedMotion);
  const [saveDataEnabled, setSaveDataEnabled] = useState(false);
  const [isDesktopBreakpoint, setIsDesktopBreakpoint] = useState(false);
  const [isPhoneBreakpoint, setIsPhoneBreakpoint] = useState(true);
  const [isHeightEligible, setIsHeightEligible] = useState(true);
  const [isLandscapeShort, setIsLandscapeShort] = useState(forceLandscapeStack);
  const [supportsNativeTimeline, setSupportsNativeTimeline] = useState(true);
  const [motionLite, setMotionLite] = useState(forceMotionLite);
  const [isCtaExited, setIsCtaExited] = useState(false);
  const [devProgressP, setDevProgressP] = useState<number | null>(null);
  const [partnerEntered, setPartnerEntered] = useState(false);
  const [isClientMounted, setIsClientMounted] = useState(false);
  const [isGuardSettled, setIsGuardSettled] = useState(false);
  const [isAmbientReady, setIsAmbientReady] = useState(false);
  const [isAmbientPausedByUser, setIsAmbientPausedByUser] = useState(false);
  const [isStageInView, setIsStageInView] = useState(true);
  const [isStageCovered, setIsStageCovered] = useState(false);

  const sectionRef = useRef<HTMLElement>(null);
  const runwayRef = useRef<HTMLDivElement>(null);
  const pinRef = useRef<HTMLDivElement>(null);
  const coverSheetRef = useRef<HTMLDivElement>(null);
  const partnerBlockRef = useRef<HTMLDivElement>(null);
  const stageMediaRef = useRef<HTMLDivElement>(null);
  const stageImgRef = useRef<HTMLImageElement>(null);
  const stageVideoRef = useRef<HTMLVideoElement>(null);
  const modalRef = useRef<HTMLDivElement>(null);
  const modalCloseRef = useRef<HTMLButtonElement>(null);
  const heroTriggerRef = useRef<HTMLButtonElement>(null);
  const lastTriggerRef = useRef<HTMLButtonElement | null>(null);
  const ctaExitedRef = useRef(false);
  const prevForceMotionLiteRef = useRef(forceMotionLite);

  const isDark = surface === "dark";
  const isValidPhoto = !forceTypographic && hasValidHeroPhoto(photoConfig);
  const activePhoto = isValidPhoto ? photoConfig : null;
  const activePortrait =
    activePhoto && !disablePortraitFallback && activePhoto.portrait ? activePhoto.portrait : null;
  const activeSilhouette: HeroSilhouetteMode =
    silhouetteOverride || activePhoto?.silhouette || "cutout";
  const activeMotion = activePhoto?.motion;
  const effectiveReducedMotion = forceReducedMotion || prefersReducedMotion;
  const effectiveMotionLite = forceMotionLite || motionLite;

  const isStoryConfigured =
    Boolean(activePhoto) &&
    activeSilhouette !== "card" &&
    activeMotion?.scrollStory !== false;
  const storyActive =
    isStoryConfigured &&
    isDesktopBreakpoint &&
    isHeightEligible &&
    !effectiveReducedMotion &&
    !saveDataEnabled &&
    !effectiveMotionLite;
  const mobileMotionConfig = activePortrait?.motion || heroMobileMotion;
  const mobileCoverActive =
    Boolean(activePhoto) &&
    !isDesktopBreakpoint &&
    !isLandscapeShort &&
    mobileMotionConfig.cover !== false &&
    !effectiveReducedMotion &&
    !saveDataEnabled &&
    !effectiveMotionLite;
  const mobileStoryActive = mobileCoverActive;
  const runwayActive = storyActive || mobileStoryActive;
  const isClipActive = Boolean(
    isClientMounted &&
      isGuardSettled &&
      activePhoto?.clip?.enabled &&
      activePhoto?.clip?.src &&
      !effectiveReducedMotion &&
      !saveDataEnabled &&
      !effectiveMotionLite
  );

  useEffect(() => {
    setIsClientMounted(true);
  }, []);

  // Pause hero ambient video when offscreen, covered by cover sheet, tab hidden, modal open, or paused by user
  useEffect(() => {
    const stageEl = stageMediaRef.current;
    if (!isClipActive || !stageEl) return;

    const obs = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) setIsStageInView(entry.isIntersecting);
      },
      { threshold: 0.04 }
    );
    obs.observe(stageEl);
    return () => obs.disconnect();
  }, [isClipActive]);

  useEffect(() => {
    const videoEl = stageVideoRef.current;
    if (!videoEl || !isClipActive) return;

    const syncPlayback = () => {
      const shouldPlay =
        isStageInView && !isStageCovered && !document.hidden && !isModalOpen && !isAmbientPausedByUser;
      if (shouldPlay) {
        videoEl.play().catch(() => {});
      } else {
        videoEl.pause();
      }
    };

    if (videoEl.readyState >= 3) {
      setIsAmbientReady(true);
    }
    syncPlayback();
    document.addEventListener("visibilitychange", syncPlayback);
    return () => document.removeEventListener("visibilitychange", syncPlayback);
  }, [isClipActive, isStageInView, isStageCovered, isModalOpen, isAmbientPausedByUser]);

  // Dev-time validator & dev-only ?p=0..1 state freeze param (stripped in production builds)
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" && !forceTypographic) {
      validateHeroPhoto(photoConfig);
    }
  }, [photoConfig, forceTypographic]);

  useLayoutEffect(() => {
    if (process.env.NODE_ENV === "production" || typeof window === "undefined") {
      return;
    }
    const raw = new URLSearchParams(window.location.search).get("p");
    if (raw === null || raw.trim() === "") {
      setDevProgressP(null);
      return;
    }
    const parsed = Number.parseFloat(raw);
    if (!Number.isFinite(parsed)) {
      setDevProgressP(null);
      return;
    }
    const clamped = Math.max(0, Math.min(1, parsed));
    setDevProgressP(clamped);
    sectionRef.current?.style.setProperty("--p", String(clamped));
    ctaExitedRef.current = clamped > 0.22;
    setIsCtaExited(clamped > 0.22);
  }, []);

  // Motion, network Save-Data, viewport eligibility & CSS scroll-timeline detection
  useEffect(() => {
    if (typeof window === "undefined") return;
    const mqReduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const mqDesktop = window.matchMedia("(min-width: 900px)");
    const mqPhone = window.matchMedia("(max-width: 599px)");
    const mqHeight = window.matchMedia("(min-height: 640px)");
    const mqLandscapeShort = window.matchMedia(
      "(max-width: 950px) and (orientation: landscape) and (max-height: 500px)"
    );

    const syncFlags = () => {
      setPrefersReducedMotion(forceReducedMotion || mqReduced.matches);
      setIsDesktopBreakpoint(mqDesktop.matches);
      setIsPhoneBreakpoint(mqPhone.matches);
      setIsHeightEligible(mqHeight.matches);
      setIsLandscapeShort(forceLandscapeStack || mqLandscapeShort.matches);
      const navConn = (navigator as unknown as { connection?: { saveData?: boolean } }).connection;
      setSaveDataEnabled(Boolean(navConn?.saveData));
      const hasTimeline =
        typeof CSS !== "undefined" &&
        typeof CSS.supports === "function" &&
        CSS.supports("animation-timeline", "scroll()") &&
        CSS.supports("animation-timeline", "view()");
      setSupportsNativeTimeline(hasTimeline);
    };
    syncFlags();

    mqReduced.addEventListener("change", syncFlags);
    mqDesktop.addEventListener("change", syncFlags);
    mqPhone.addEventListener("change", syncFlags);
    mqHeight.addEventListener("change", syncFlags);
    mqLandscapeShort.addEventListener("change", syncFlags);
    return () => {
      mqReduced.removeEventListener("change", syncFlags);
      mqDesktop.removeEventListener("change", syncFlags);
      mqPhone.removeEventListener("change", syncFlags);
      mqHeight.removeEventListener("change", syncFlags);
      mqLandscapeShort.removeEventListener("change", syncFlags);
    };
  }, [forceReducedMotion, forceLandscapeStack]);

  // Keep motionLite state synchronized only when preview toggles forceMotionLite off
  useEffect(() => {
    const wasForced = prevForceMotionLiteRef.current;
    prevForceMotionLiteRef.current = forceMotionLite;
    if (forceMotionLite) {
      document.documentElement.classList.add("motion-lite");
      setMotionLite(true);
    } else if (wasForced && typeof window !== "undefined") {
      document.documentElement.classList.remove("motion-lite");
      setMotionLite(false);
    }
  }, [forceMotionLite]);

  // Partner block reveal once in view on < 900px
  useEffect(() => {
    const el = partnerBlockRef.current;
    if (!el || effectiveReducedMotion) {
      setPartnerEntered(true);
      return;
    }
    const obs = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setPartnerEntered(true);
          obs.disconnect();
        }
      },
      { threshold: 0.1 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [effectiveReducedMotion]);

  // Idle Frame Guard (Section I & Mobile Guard): sample ~780ms idle rAF frame times at scrollY=0 before loading heavy ambient video
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (forceMotionLite || document.documentElement.classList.contains("motion-lite")) {
      setMotionLite(true);
      setIsGuardSettled(true);
      return;
    }
    if (effectiveReducedMotion || saveDataEnabled || devProgressP !== null) {
      setIsGuardSettled(true);
      return;
    }

    const deltas: number[] = [];
    let lastTs = performance.now();
    let rafId = 0;
    let settled = false;

    const finalize = () => {
      if (settled) return;
      settled = true;
      window.cancelAnimationFrame(rafId);
      setIsGuardSettled(true);
      if (deltas.length >= 6) {
        const sorted = [...deltas].sort((a, b) => a - b);
        const median = sorted[Math.floor(sorted.length / 2)];
        if (median > 24 && window.scrollY === 0) {
          document.documentElement.classList.add("motion-lite");
          setMotionLite(true);
        }
      }
    };

    const tick = (now: number) => {
      if (settled) return;
      if (window.scrollY > 0) {
        // Freeze decision immediately before page height could shift mid-scroll
        settled = true;
        setIsGuardSettled(true);
        return;
      }
      deltas.push(now - lastTs);
      lastTs = now;
      if (deltas.length >= 24) {
        finalize();
      } else {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    rafId = window.requestAnimationFrame(tick);
    const stopTimer = window.setTimeout(finalize, 780);

    return () => {
      settled = true;
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(stopTimer);
    };
  }, [forceMotionLite, effectiveReducedMotion, saveDataEnabled, devProgressP]);

  // Measure actual Navbar edges + logo mark X so --hero-edge, --hero-pad-x & push caps stay exact
  useLayoutEffect(() => {
    if (typeof window === "undefined") return;
    const sectionEl = sectionRef.current;
    if (!sectionEl) return;

    const syncNavGeometry = () => {
      const pill = document.querySelector<HTMLElement>(".nav-bar-pill");
      if (!pill) return;
      const pillRect = pill.getBoundingClientRect();
      const logoImg =
        pill.querySelector<HTMLElement>('a[href="/"] img') ||
        pill.querySelector<HTMLElement>(".nav-brand-col");
      const logoRect = logoImg?.getBoundingClientRect();
      const isDesktopNow = window.innerWidth >= 900;

      sectionEl.style.setProperty("--hero-edge", `${pillRect.left}px`);
      sectionEl.style.setProperty("--hero-width", `${pillRect.width}px`);
      sectionEl.style.setProperty("--hero-nav-bottom", `${pillRect.bottom}px`);
      if (logoRect) {
        const offset = isDesktopNow
          ? Math.max(8, Math.round(logoRect.left - pillRect.left))
          : Math.max(16, Math.round(logoRect.left));
        sectionEl.style.setProperty("--hero-pad-x", `${offset}px`);
      }
      if (activePhoto) {
        const stageW = Math.max(1, pillRect.width);
        const capDesktop = activePhoto.width / stageW;
        const requestedPush = activeMotion?.push ?? 1.16;
        const boundedPush = Math.max(1, Math.min(requestedPush, capDesktop));
        const midPush = 1 + (boundedPush - 1) * (0.09 / 0.16);
        sectionEl.style.setProperty("--hero-push", boundedPush.toFixed(4));
        sectionEl.style.setProperty("--hero-push-mid", midPush.toFixed(4));

        const vw = Math.max(1, window.innerWidth);
        const isPhoneNow = vw < 600;
        if (isPhoneNow && !forceLandscapeStack) {
          const opticalW = activePortrait
            ? (activePortrait.opticalWidth ?? activePortrait.width)
            : activePhoto.width;
          // Compensate for HTML responsive <picture> density-corrected naturalWidth (sizes="100vw")
          const dpr = Math.max(1, window.devicePixelRatio || 1);
          const rawNat = stageImgRef.current?.naturalWidth || 0;
          const naturalW = activePortrait
            ? Math.max(activePortrait.width, Math.round(rawNat * dpr))
            : Math.max(activePhoto.width, Math.round(rawNat * dpr));
          const capPhone = Math.min(naturalW, opticalW) / vw;
          const reqPhone = activePortrait?.motion?.push ?? heroMobileMotion.push;
          const boundedMobile = Math.max(1, Math.min(reqPhone, capPhone));
          sectionEl.style.setProperty("--hero-mobile-push", boundedMobile.toFixed(4));
        } else {
          const capTablet = activePhoto.width / vw;
          const boundedTablet = Math.max(1, Math.min(1.08, capTablet));
          sectionEl.style.setProperty("--hero-mobile-push", boundedTablet.toFixed(4));
        }
      }
    };

    syncNavGeometry();

    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== "undefined") {
      ro = new ResizeObserver(syncNavGeometry);
      const pill = document.querySelector<HTMLElement>(".nav-bar-pill");
      if (pill) ro.observe(pill);
      ro.observe(document.documentElement);
    }
    window.addEventListener("resize", syncNavGeometry, { passive: true });
    if (document.fonts?.ready) {
      document.fonts.ready.then(syncNavGeometry).catch(() => {});
    }

    return () => {
      if (ro) ro.disconnect();
      window.removeEventListener("resize", syncNavGeometry);
    };
  }, [activePhoto, activePortrait, activeMotion?.push, forceLandscapeStack]);

  // Entrance Sequence ("APEL PAGI" desktop / "LEMBAR" mobile): decode-triggered t0 <=1500ms, instant finish, 4s fail-safe
  useLayoutEffect(() => {
    if (typeof window === "undefined") return;
    const htmlEl = document.documentElement;
    const mobileIntroOn =
      !isDesktopBreakpoint &&
      !isLandscapeShort &&
      !effectiveReducedMotion &&
      !effectiveMotionLite &&
      !saveDataEnabled &&
      mobileMotionConfig.intro !== false;
    const desktopIntroOn =
      isDesktopBreakpoint &&
      !effectiveReducedMotion &&
      !effectiveMotionLite &&
      !saveDataEnabled &&
      activeMotion?.intro !== false;
    const introEnabled = Boolean(
      activePhoto && !forceTypographic && (desktopIntroOn || mobileIntroOn)
    );
    const isReplay = typeof introTriggerKey === "number" && introTriggerKey > 0;

    if (!introEnabled || devProgressP !== null) {
      htmlEl.classList.remove("intro", "intro-go");
      return;
    }

    if (isReplay) {
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const saveData = Boolean(
        (navigator as unknown as { connection?: { saveData?: boolean } }).connection?.saveData
      );
      if (!reduced && !saveData) {
        htmlEl.classList.remove("intro-go");
        htmlEl.classList.add("intro");
        void htmlEl.offsetWidth;
      }
    }

    if (!htmlEl.classList.contains("intro")) {
      return;
    }

    let cancelled = false;
    let started = false;
    let fallbackTimer = 0;
    let failSafeTimer = 0;

    const finishIntroInstantly = () => {
      if (cancelled) return;
      cancelled = true;
      window.clearTimeout(fallbackTimer);
      window.clearTimeout(failSafeTimer);
      try {
        const anims = document.getAnimations?.() || [];
        for (const a of anims) {
          const target = (a.effect as KeyframeEffect | null)?.target as Element | null;
          if (target && target.closest("#beranda")) {
            a.finish();
          }
        }
      } catch {}
      htmlEl.classList.remove("intro", "intro-go");
      removeInputListeners();
    };

    const removeInputListeners = () => {
      window.removeEventListener("pointerdown", finishIntroInstantly);
      window.removeEventListener("keydown", finishIntroInstantly);
      window.removeEventListener("wheel", finishIntroInstantly);
      window.removeEventListener("touchstart", finishIntroInstantly);
      window.removeEventListener("scroll", finishIntroInstantly);
    };

    const startIntroAtT0 = () => {
      if (cancelled || started) return;
      started = true;
      window.clearTimeout(fallbackTimer);
      (window as unknown as { __heroIntroT0?: number }).__heroIntroT0 = performance.now();
      htmlEl.classList.add("intro-go");
      failSafeTimer = window.setTimeout(() => {
        if (cancelled) return;
        htmlEl.classList.remove("intro", "intro-go");
        removeInputListeners();
      }, 4000);
    };

    window.addEventListener("pointerdown", finishIntroInstantly, { once: true, passive: true });
    window.addEventListener("keydown", finishIntroInstantly, { once: true, passive: true });
    window.addEventListener("wheel", finishIntroInstantly, { once: true, passive: true });
    window.addEventListener("touchstart", finishIntroInstantly, { once: true, passive: true });
    window.addEventListener("scroll", finishIntroInstantly, { once: true, passive: true });

    fallbackTimer = window.setTimeout(startIntroAtT0, 1500);

    const imgEl = stageImgRef.current;
    if (imgEl) {
      if (imgEl.complete && imgEl.naturalWidth > 0 && typeof imgEl.decode !== "function") {
        startIntroAtT0();
      } else if (typeof imgEl.decode === "function") {
        imgEl
          .decode()
          .then(startIntroAtT0)
          .catch(startIntroAtT0);
      } else {
        imgEl.addEventListener("load", startIntroAtT0, { once: true });
        imgEl.addEventListener("error", startIntroAtT0, { once: true });
      }
    } else {
      startIntroAtT0();
    }

    return () => {
      cancelled = true;
      window.clearTimeout(fallbackTimer);
      window.clearTimeout(failSafeTimer);
      removeInputListeners();
    };
  }, [
    activePhoto,
    activeMotion?.intro,
    mobileMotionConfig.intro,
    isDesktopBreakpoint,
    isLandscapeShort,
    effectiveReducedMotion,
    effectiveMotionLite,
    saveDataEnabled,
    forceTypographic,
    devProgressP,
    introTriggerKey,
  ]);

  // Passive rAF scroll listener: drives --p fallback (desktop & mobile "Naik Lembar"), CTA tabindex >0.22, & active will-change
  useEffect(() => {
    if (typeof window === "undefined") return;
    const sectionEl = sectionRef.current;
    const runwayEl = runwayRef.current;
    const pinEl = pinRef.current;
    const stageEl = stageMediaRef.current;
    if (
      !sectionEl ||
      !runwayEl ||
      !pinEl ||
      !activePhoto ||
      effectiveReducedMotion ||
      saveDataEnabled
    ) {
      return;
    }

    if (devProgressP !== null) {
      sectionEl.style.setProperty("--p", devProgressP.toFixed(4));
      return;
    }

    let rafId: number | null = null;
    let idleTimer = 0;

    const syncScrollState = () => {
      rafId = null;
      if (runwayActive) {
        const maxTravel = Math.max(1, runwayEl.offsetHeight - pinEl.offsetHeight);
        const scrolled = -runwayEl.getBoundingClientRect().top;
        const p = Math.max(0, Math.min(1, scrolled / maxTravel));
        if (!supportsNativeTimeline) {
          sectionEl.style.setProperty("--p", p.toFixed(4));
        }
        const exitThreshold = isDesktopBreakpoint ? 0.22 : 0.34;
        const exited = p > exitThreshold;
        if (exited !== ctaExitedRef.current) {
          ctaExitedRef.current = exited;
          setIsCtaExited(exited);
        }
        const coverRect = coverSheetRef.current?.getBoundingClientRect();
        const stageRect = stageMediaRef.current?.getBoundingClientRect();
        const covered =
          p >= 0.94 ||
          Boolean(coverRect && stageRect && coverRect.top <= stageRect.top + 48);
        setIsStageCovered((prev) => (prev === covered ? prev : covered));
      } else {
        setIsStageCovered((prev) => (prev ? false : prev));
        if (effectiveMotionLite && isDesktopBreakpoint) {
          if (!supportsNativeTimeline) {
            const limit = Math.max(1, (window.innerHeight || 800) * 0.6);
            const mp = Math.max(0, Math.min(1, window.scrollY / limit));
            sectionEl.style.setProperty("--mobile-p", mp.toFixed(4));
          }
        }
      }
    };

    const onScroll = () => {
      if (runwayActive) {
        runwayEl.setAttribute("data-hero-scrolling", "true");
        window.clearTimeout(idleTimer);
        idleTimer = window.setTimeout(() => {
          runwayEl.removeAttribute("data-hero-scrolling");
        }, 160);
      }
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(syncScrollState);
    };

    syncScrollState();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", syncScrollState, { passive: true });

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", syncScrollState);
      window.clearTimeout(idleTimer);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      runwayEl.removeAttribute("data-hero-scrolling");
      stageEl?.removeAttribute("data-hero-scrolling");
    };
  }, [
    activePhoto,
    runwayActive,
    supportsNativeTimeline,
    effectiveReducedMotion,
    saveDataEnabled,
    isDesktopBreakpoint,
    effectiveMotionLite,
    devProgressP,
  ]);

  // Build traceable stats (3 items max unless real Partner DB exists)
  const heroFacts: FactItem[] = useMemo(() => {
    const cmsStats = schoolInfo?.stats || [];
    const pickValue = (keyword: string, fallback: string) => {
      const match = cmsStats.find((s) =>
        s.label.toLowerCase().includes(keyword)
      );
      return match?.value || fallback;
    };

    const programCount =
      majors && majors.length > 0
        ? String(majors.length)
        : pickValue("program", "8");

    const studentCount = pickValue("siswa", "2.000+");

    const foundedValue = schoolInfo?.foundedYear
      ? String(schoolInfo.foundedYear)
      : pickValue("berdiri", "1952");

    return [
      { label: "Program Keahlian", value: programCount },
      { label: "Siswa Aktif", value: studentCount },
      { label: "Berdiri sejak", value: foundedValue },
    ];
  }, [schoolInfo?.stats, schoolInfo?.foundedYear, majors]);

  const openVideoModal = useCallback((trigger?: HTMLButtonElement | null) => {
    lastTriggerRef.current = trigger || heroTriggerRef.current;
    setModalEmbedLoaded(false);
    setIsModalOpen(true);
  }, []);

  const closeVideoModal = useCallback(() => {
    setIsModalOpen(false);
    setModalEmbedLoaded(false);
    window.setTimeout(() => {
      lastTriggerRef.current?.focus();
    }, 20);
  }, []);

  // Accessible Modal focus trap + Escape handling
  useEffect(() => {
    if (!isModalOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const t = window.setTimeout(() => {
      modalCloseRef.current?.focus();
    }, 50);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        closeVideoModal();
        return;
      }
      if (e.key === "Tab" && modalRef.current) {
        const focusables = modalRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), iframe, [tabindex]:not([tabindex="-1"])'
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [isModalOpen, closeVideoModal]);

  const h1ColorClass = isDark
    ? "text-[var(--text-dark)]"
    : "text-[var(--brand-900)] dark:text-[var(--text-dark)]";

  const subtitleColorClass = isDark
    ? "text-[var(--text-2-dark)]"
    : "text-[var(--text-2)] dark:text-[var(--text-2-dark)]";

  const eyebrowColorClass = isDark
    ? "text-[var(--brand-400-dark)]"
    : "text-[var(--brand-700)] dark:text-[var(--brand-400-dark)]";

  const videoLabelColorClass = isDark
    ? "text-[var(--brand-400-dark)]"
    : "text-[var(--brand-700)] dark:text-[var(--brand-400-dark)]";

  const partnerTextColorClass = isDark
    ? "text-[var(--text-dark)]"
    : "text-[var(--text)] dark:text-[var(--text-dark)]";

  const partnerDividerClass = isDark
    ? "bg-[var(--hairline-dark)]"
    : "bg-[var(--hairline)] dark:bg-[var(--hairline-dark)]";

  // Renders Video Modal Shared Across Both Fallbacks and Formasi
  const renderVideoModal = () =>
    isModalOpen && (
      <div
        className="fixed inset-0 z-50 bg-black/75 backdrop-blur-md flex items-center justify-center p-4 sm:p-6"
        onClick={closeVideoModal}
      >
        <div
          ref={modalRef}
          role="dialog"
          aria-modal="true"
          aria-labelledby="hero-video-title"
          className="w-full max-w-5xl bg-[var(--surface)] text-[var(--text)] rounded-[28px] overflow-hidden shadow-[var(--shadow-float)] border-[0.5px] border-[var(--hairline)] animate-fadeIn"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="px-5 sm:px-6 py-4 border-b-[0.5px] border-[var(--hairline)] flex items-center justify-between gap-4">
            <div className="min-w-0">
              <span className="text-[13px] font-semibold text-[var(--brand-700)] block">
                Profil sekolah
              </span>
              <h2
                id="hero-video-title"
                className="font-semibold text-[16px] sm:text-[18px] text-[var(--brand-900)] truncate"
              >
                Profil Resmi SMK Negeri 3 Yogyakarta
              </h2>
            </div>
            <button
              ref={modalCloseRef}
              type="button"
              onClick={closeVideoModal}
              className="w-11 h-11 rounded-full hover:bg-[var(--surface-secondary)] text-[var(--text-2)] hover:text-[var(--brand-900)] flex items-center justify-center transition-colors shrink-0"
              aria-label="Tutup pemutar video"
            >
              <X className="w-5 h-5" strokeWidth={1.5} aria-hidden="true" />
            </button>
          </div>

          <div className="aspect-video w-full bg-[var(--brand-900)] relative overflow-hidden">
            {modalEmbedLoaded ? (
              <iframe
                src={`https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&playsinline=1&rel=0`}
                title="Profil Resmi SMK Negeri 3 Yogyakarta"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                referrerPolicy="strict-origin-when-cross-origin"
                allowFullScreen
                className="w-full h-full border-0"
              />
            ) : (
              <button
                type="button"
                onClick={() => setModalEmbedLoaded(true)}
                aria-label="Muat dan putar video profil resmi SMK Negeri 3 Yogyakarta di YouTube"
                className="group relative w-full h-full flex flex-col items-center justify-center p-6 text-center focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-white"
              >
                <span
                  aria-hidden="true"
                  className="hero-glass-pill relative z-10 w-[72px] h-[72px] rounded-full shadow-[var(--shadow-float)] flex items-center justify-center text-[var(--brand-900)] transition-transform duration-200 ease-apple group-hover:scale-105 group-active:scale-95"
                >
                  <Play className="w-7 h-7 fill-current ml-0.5" strokeWidth={1.5} />
                </span>
                <span className="relative z-10 mt-4 text-[15px] font-medium text-[var(--text-dark)]">
                  Putar video profil resmi (YouTube)
                </span>
              </button>
            )}
          </div>

          <div className="px-5 sm:px-6 py-3.5 border-t-[0.5px] border-[var(--hairline)] flex flex-wrap items-center justify-between gap-3 text-[13px] text-[var(--text-2)]">
            <span>Pusat Keunggulan Ketarunaan &amp; Teknologi D.I. Yogyakarta</span>
            <a
              href={`https://www.youtube.com/watch?v=${videoId}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 font-semibold text-[var(--brand-700)] hover:underline underline-offset-4 min-h-[36px]"
            >
              <span>Buka di YouTube</span>
              <ExternalLink className="w-3.5 h-3.5" strokeWidth={1.5} aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>
    );

  const partnerBorderClass = isDark
    ? "border-[var(--hairline-dark)]"
    : "border-[var(--hairline)] dark:border-[var(--hairline-dark)]";

  // Renders Shared Partner Line Footer Block
  const renderPartnerLine = (extraClass = "") => (
    <div
      ref={partnerBlockRef}
      data-hero-partners
      data-partner-entered={partnerEntered ? "true" : undefined}
      className={`text-left min-[600px]:text-center ${extraClass}`.trim()}
    >
      <Eyebrow as="p" surface={surface} className="text-left min-[600px]:text-center mb-2.5 min-[600px]:mb-3">
        Jejaring kemitraan DUDIKA
      </Eyebrow>

      <ul
        role="list"
        className={`flex flex-col min-[600px]:flex-row flex-wrap items-start min-[600px]:items-center min-[600px]:justify-center min-[600px]:gap-y-2 text-[15px] min-[600px]:text-[17px] font-medium leading-[1.4] ${partnerTextColorClass}`}
      >
        {DUDIKA_PARTNERS.map((partner, idx) => (
          <li
            key={partner}
            style={{ "--partner-delay": `${idx * 60}ms` } as React.CSSProperties}
            className={`hero-partner-item flex items-center justify-start min-[600px]:justify-center w-full min-h-[42px] min-[600px]:w-auto min-[600px]:min-h-0 ${
              idx > 0 ? `max-[599px]:border-t-[0.5px] ${partnerBorderClass}` : ""
            }`.trim()}
          >
            {idx > 0 && (
              <span
                aria-hidden="true"
                className={`hidden min-[600px]:inline-block w-[0.5px] h-4 mx-5 ${partnerDividerClass}`}
              />
            )}
            <span>{partner}</span>
          </li>
        ))}
      </ul>
    </div>
  );

  // ---------------------------------------------------------------------------
  // AUTOMATIC FALLBACK 2: TYPOGRAPHIC HERO (when heroPhoto is missing/invalid)
  // ---------------------------------------------------------------------------
  if (!activePhoto) {
    const surfaceClass = isDark
      ? "hero-surface-dark text-[var(--text-dark)]"
      : "hero-surface-light text-[var(--text)] dark:text-[var(--text-dark)]";

    return (
      <>
        <section
          ref={sectionRef}
          id={isDark ? undefined : "beranda"}
          data-hero-mode="typographic"
          aria-labelledby={headingId}
          className={`${surfaceClass} pt-[calc(var(--hero-nav-bottom)+clamp(32px,3.6vw,52px))] pb-[var(--hero-pb)] w-full max-w-full`}
        >
          <div className="max-w-[1040px] mx-auto px-5 sm:px-6 text-center">
            <div data-hero-eyebrow className="inline-flex flex-col items-center gap-2">
              <span className={`text-[15px] font-semibold leading-[1.35] ${eyebrowColorClass}`}>
                Pusat Keunggulan
              </span>
              <span aria-hidden="true" className="w-6 h-[2px] rounded-full bg-[var(--gold-500)]" />
            </div>

            <h1
              id={headingId}
              className={`mt-4 font-display font-semibold text-[clamp(40px,5.6vw,72px)] leading-[1.05] tracking-[-0.03em] [text-wrap:balance] mx-auto ${h1ColorClass}`}
            >
              SMK Negeri 3 Yogyakarta
            </h1>

            <p className={`mt-4 text-[clamp(19px,1.55vw,21px)] leading-[1.45] max-w-[52ch] mx-auto font-normal ${subtitleColorClass}`}>
              Sekolah berbasis ketarunaan, kewirausahaan, teknologi &amp; budaya.
            </p>

            <div className="mt-7 flex flex-wrap items-center justify-center gap-4 sm:gap-6">
              <Link
                href="/kabar?category=SPMB"
                className="inline-flex items-center justify-center h-[52px] min-h-[44px] px-7 rounded-full bg-[var(--brand-600)] hover:bg-[var(--brand-500)] text-[var(--brand-on-fill)] text-[15px] font-semibold shadow-[var(--shadow-brand)] transition-[background-color,transform,box-shadow] duration-200 ease-apple active:scale-[0.98]"
              >
                Info SPMB 2026
              </Link>

              <button
                ref={heroTriggerRef}
                type="button"
                onClick={() => openVideoModal(heroTriggerRef.current)}
                className={`group inline-flex items-center gap-2 min-h-[44px] px-2 text-[15px] font-semibold transition-colors duration-200 ${videoLabelColorClass}`}
              >
                <Play className="w-4 h-4 fill-current shrink-0" strokeWidth={1.5} aria-hidden="true" />
                <span className="group-hover:underline underline-offset-4">Putar video profil</span>
              </button>
            </div>
          </div>

          <div data-hero-stats className="w-[min(1200px,calc(100%-48px))] mx-auto mt-10 sm:mt-11">
            <FactList items={heroFacts} surface={surface} size="lg" reveal={false} />
            {renderPartnerLine("mt-[clamp(48px,6vw,72px)]")}
          </div>

          {renderVideoModal()}
        </section>
        {children}
      </>
    );
  }

  // ---------------------------------------------------------------------------
  // CONCEPT "FORMASI" (>=900px) & "LEMBAR" (<900px)
  // ---------------------------------------------------------------------------
  const isCardSilhouette = activeSilhouette === "card";
  const focalDesktop = `${activePhoto.focal.x}% ${activePhoto.focal.y}%`;
  const focalMobileLandscape = activePhoto.focalMobile
    ? `${activePhoto.focalMobile.x}% ${activePhoto.focalMobile.y}%`
    : focalDesktop;
  const focalPortrait = activePortrait
    ? `${activePortrait.focal.x}% ${activePortrait.focal.y}%`
    : focalMobileLandscape;
  const activeFocalPushDesktop = `${activePhoto.focalPush.x}% ${activePhoto.focalPush.y}%`;
  const activeFocalPushMobile = activePortrait
    ? `${activePortrait.focalPush.x}% ${activePortrait.focalPush.y}%`
    : activeFocalPushDesktop;
  const activeRevealMode = activeMotion?.reveal ?? "cutout-exit";
  const coverActive = runwayActive && (!isDesktopBreakpoint || activeMotion?.cover !== false);
  const useVarDriver = runwayActive && (devProgressP !== null || !supportsNativeTimeline);
  const mobileScrollDriver = mobileStoryActive
    ? devProgressP !== null || !supportsNativeTimeline
      ? "var"
      : "native"
    : "none";
  const simpleScrollMode =
    !storyActive && !effectiveReducedMotion && !saveDataEnabled && effectiveMotionLite && isDesktopBreakpoint
      ? supportsNativeTimeline
        ? "native"
        : "var"
      : undefined;

  const ensureColophonControlVisible = () => {
    const btn = heroTriggerRef.current;
    const sheet = coverSheetRef.current;
    if (!btn || !sheet || !coverActive) return;
    const bR = btn.getBoundingClientRect();
    const sR = sheet.getBoundingClientRect();
    if (sR.top < bR.bottom + 8) {
      window.scrollTo({ top: 0, behavior: effectiveReducedMotion ? "auto" : "smooth" });
    }
  };

  const upperSurfaceClass = isDark
    ? "hero-formasi-upper hero-formasi-dark text-[var(--text-dark)]"
    : "hero-formasi-upper text-[var(--text)] dark:text-[var(--text-dark)]";

  return (
    <section
      ref={sectionRef}
      id={isDark ? undefined : "beranda"}
      data-hero-mode={isCardSilhouette ? "formasi-card" : "formasi-cutout"}
      data-mobile-mode={isLandscapeShort ? "landscape-static" : "poster-formasi"}
      data-portrait-fallback={disablePortraitFallback || !activePortrait ? "true" : undefined}
      data-scroll-story={runwayActive ? "on" : "off"}
      data-motion-lite={effectiveMotionLite ? "true" : undefined}
      data-reduced-motion={effectiveReducedMotion ? "true" : undefined}
      data-short-screen={forceShortScreen ? "true" : undefined}
      data-landscape-stack={isLandscapeShort ? "true" : undefined}
      data-dev-p={
        process.env.NODE_ENV !== "production" && devProgressP !== null
          ? devProgressP.toFixed(2)
          : undefined
      }
      aria-labelledby={headingId}
      className={`${upperSurfaceClass} w-full max-w-full`}
    >
      {/* Scroll Story Runway (0 height overhead when disabled/landscape-short/reduced/motion-lite) */}
      <div
        ref={runwayRef}
        data-scroll-driver={
          runwayActive ? (useVarDriver ? "var" : "native") : "none"
        }
        style={
          storyActive
            ? ({
                "--runway": activeMotion?.runway || "80svh",
                "--cover-overlap": "24svh",
              } as React.CSSProperties)
            : mobileStoryActive
              ? ({
                  "--runway": forceShortScreen ? "52svh" : "62svh",
                  "--cover-overlap": "18svh",
                } as React.CSSProperties)
              : undefined
        }
        className={`hero-runway ${runwayActive ? "hero-runway-active" : ""}`.trim()}
      >
        {/* Sticky Pinned Stage: full 100svh "Poster Formasi" on <900px, "Formasi Cutout" on >=900px */}
        <div
          ref={pinRef}
          className="hero-pin pt-[calc(var(--hero-nav-bottom)+clamp(10px,1.8svh,20px))] min-[900px]:pt-[calc(var(--hero-nav-bottom)+var(--hero-gap))]"
        >
          {/* DOM Reading Order: eyebrow -> H1 -> subtitle -> CTA -> video link -> <figure> (img + figcaption) -> stats -> partner line */}
          <div className="hero-formasi-grid">
            {/* 1. TEXT BLOCK & INDEPENDENT OVERLAY CUTOUT */}
            <div
              className={
                isCardSilhouette
                  ? [
                      "contents",
                      "min-[900px]:flex min-[900px]:flex-col min-[900px]:items-start",
                      "min-[900px]:col-span-1 min-[900px]:col-start-1 min-[900px]:row-start-1 min-[900px]:self-end min-[900px]:z-10",
                      "min-[900px]:m-6 min-[900px]:p-8 min-[900px]:rounded-[28px] min-[900px]:bg-[var(--hero-bg)] min-[900px]:border-[0.5px] min-[900px]:border-[var(--hairline)] min-[900px]:shadow-[var(--shadow-card)]",
                    ].join(" ")
                  : "hero-cutout-clip"
              }
            >
              <div
                data-hero-cutout={!isCardSilhouette ? true : undefined}
                data-reveal={!isCardSilhouette ? activeRevealMode : undefined}
                className={isCardSilhouette ? "contents" : "contents min-[900px]:block hero-cutout-unit"}
              >
                <div className={isCardSilhouette ? "contents" : "contents min-[900px]:block min-[900px]:relative min-[900px]:w-full hero-cutout-intro"}>
                  {!isCardSilhouette && (
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 38 38"
                      className="hidden min-[900px]:block pointer-events-none absolute left-0 bottom-[calc(100%-2px)] w-[38px] h-[38px] text-[var(--hero-bg)]"
                    >
                      <path
                        d="M 0 0 L 2 0 A 36 36 0 0 0 38 36 L 38 38 L 0 38 Z"
                        fill="currentColor"
                      />
                    </svg>
                  )}

                  <div
                    data-hero-cutout-body={!isCardSilhouette ? true : undefined}
                    className={
                      isCardSilhouette
                        ? "contents"
                        : "contents min-[900px]:flex min-[900px]:flex-col min-[900px]:items-start hero-cutout-body bg-[var(--hero-bg)]"
                    }
                  >
                    <div
                      data-hero-eyebrow
                      className="hero-text-item hero-text-exit-4 hero-m-eyebrow inline-flex flex-col items-start gap-2"
                    >
                      <span className={`hero-eyebrow-intro inline-block text-[15px] font-semibold leading-[1.35] ${eyebrowColorClass}`}>
                        Pusat Keunggulan
                      </span>
                      <span aria-hidden="true" className="hero-gold-bar w-6 h-[2px] rounded-full bg-[var(--gold-500)]" />
                    </div>

                    <h1
                      id={headingId}
                      className={`hero-text-item hero-text-exit-3 hero-m-h1 font-display font-semibold text-[clamp(30px,min(8.8vw,4.7svh),44px)] min-[600px]:text-[clamp(38px,5.8vw,52px)] min-[900px]:text-[clamp(44px,min(5.2vw,8vh),76px)] leading-[1.04] tracking-[-0.03em] [text-wrap:balance] ${h1ColorClass}`}
                    >
                      <span className="block overflow-hidden pb-[0.14em] -mb-[0.14em]">
                        <span className="block hero-h1-line hero-h1-line-1">SMK Negeri 3{" "}</span>
                      </span>
                      <span className="block overflow-hidden pb-[0.14em] -mb-[0.14em]">
                        <span className="block hero-h1-line hero-h1-line-2">Yogyakarta</span>
                      </span>
                    </h1>

                    <p
                      data-hero-subtitle
                      className={`hero-text-item hero-text-exit-2 hero-m-sub text-[15px] min-[390px]:text-[16px] min-[900px]:text-[19px] leading-[1.42] min-[900px]:leading-[1.45] max-w-[34ch] min-[600px]:max-w-[38ch] min-[900px]:max-w-[40ch] font-normal ${subtitleColorClass}`}
                    >
                      <span className="block hero-sub-intro">
                        Sekolah berbasis ketarunaan, kewirausahaan, teknologi &amp; budaya.
                      </span>
                    </p>

                    <div
                      data-hero-cta-wrap
                      className={`hero-text-item hero-text-exit-1 hero-m-cta ${
                        !isDesktopBreakpoint && isCtaExited ? "pointer-events-none" : ""
                      }`}
                    >
                      <span className="inline-block hero-cta-intro">
                        <Link
                          href="/kabar?category=SPMB"
                          data-hero-primary-cta
                          tabIndex={isCtaExited ? -1 : undefined}
                          className="hero-cta-pill inline-flex items-center justify-center h-[46px] min-[900px]:h-[52px] min-h-[44px] w-auto px-5 min-[600px]:px-6 min-[900px]:px-7 rounded-full bg-[var(--brand-600)] hover:bg-[var(--brand-500)] text-[var(--brand-on-fill)] text-[14.5px] min-[600px]:text-[15px] font-semibold shadow-[var(--shadow-brand)] transition-[background-color,transform,box-shadow] duration-200 ease-apple active:scale-[0.98] whitespace-nowrap"
                        >
                          Info SPMB 2026
                        </Link>
                      </span>
                    </div>
                  </div>

                  {!isCardSilhouette && (
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 30 30"
                      style={{ left: "var(--cut-w)" }}
                      className="hidden min-[900px]:block pointer-events-none absolute bottom-0 w-[30px] h-[30px] text-[var(--hero-bg)]"
                    >
                      <path
                        d="M 0 0 L 2 0 A 28 28 0 0 0 30 28 L 30 30 L 0 30 Z"
                        fill="currentColor"
                      />
                    </svg>
                  )}
                </div>
              </div>
            </div>

            {/* 2. VIDEO CONTROL (right after CTA in DOM/focus order; inline row on mobile/tablet, colophon right on desktop) */}
            <div
              data-hero-video-control
              className={`hero-colophon-fade hero-m-video min-[900px]:col-start-2 min-[900px]:row-start-2 min-[900px]:mt-0 min-[900px]:pt-[22px] min-[900px]:justify-self-end min-[900px]:self-start ${
                !isDesktopBreakpoint && isCtaExited ? "pointer-events-none" : ""
              }`}
            >
              <span className="inline-block hero-video-intro">
                <button
                  ref={heroTriggerRef}
                  type="button"
                  aria-label="Putar video profil"
                  tabIndex={!isDesktopBreakpoint && isCtaExited ? -1 : undefined}
                  onFocus={ensureColophonControlVisible}
                  onClick={() => openVideoModal(heroTriggerRef.current)}
                  className={`hero-video-btn group inline-flex items-center justify-start min-[900px]:justify-center gap-2 min-[900px]:gap-2.5 min-h-[44px] w-auto py-1 text-[14px] min-[600px]:text-[15px] min-[900px]:text-[16px] font-semibold transition-colors duration-200 whitespace-nowrap ${videoLabelColorClass}`}
                >
                  <span
                    aria-hidden="true"
                    className="hero-video-glyph inline-flex items-center justify-center w-9 h-9 min-[900px]:w-10 min-[900px]:h-10 rounded-full bg-[var(--sage-100)] dark:bg-[#15241C] min-[900px]:bg-[var(--brand-600)] text-[var(--brand-700)] dark:text-[var(--brand-400-dark)] min-[900px]:text-white transition-transform duration-200 ease-apple group-hover:scale-[1.06] motion-reduce:transform-none"
                  >
                    <Play className="w-3.5 h-3.5 min-[900px]:w-4 min-[900px]:h-4 fill-current shrink-0 ml-0.5" strokeWidth={1.5} />
                  </span>
                  <span className="hero-video-label group-hover:underline underline-offset-4">
                    Putar video profil
                  </span>
                </button>
              </span>
            </div>

            {/* 3. PHOTO STAGE & CAPTION (<figure>) */}
            <figure className="contents">
              <div
                ref={stageMediaRef}
                data-hero-stage
                data-mobile-scroll-driver={mobileScrollDriver}
                className={[
                  "hero-stage-media hero-m-stage relative overflow-hidden bg-[var(--sage-100)] dark:bg-[#15241C]",
                  "min-[900px]:col-span-full min-[900px]:row-start-1 min-[900px]:h-full min-[900px]:aspect-auto min-[900px]:rounded-[36px] min-[900px]:border-0 min-[900px]:z-[1]",
                ].join(" ")}
              >
                <div
                  data-simple-scroll={simpleScrollMode}
                  data-mobile-scroll-driver={mobileScrollDriver}
                  style={
                    {
                      "--hero-push-origin-m": activeFocalPushMobile,
                      "--hero-push-origin-d": activeFocalPushDesktop,
                      "--hero-img-pos-m": focalPortrait,
                      "--hero-img-pos-t": focalMobileLandscape,
                      "--hero-img-pos-d": focalDesktop,
                    } as React.CSSProperties
                  }
                  className="hero-photo w-full h-full"
                >
                  <div className="hero-photo-intro relative w-full h-full">
                    <picture className="block w-full h-full">
                      {activePortrait && !forceLandscapeStack && (
                        <>
                          {activePortrait.avifSrcset && (
                            <source
                              media="(max-width: 599px)"
                              srcSet={activePortrait.avifSrcset}
                              sizes="100vw"
                              type="image/avif"
                              width={activePortrait.width}
                              height={activePortrait.height}
                            />
                          )}
                          <source
                            media="(max-width: 599px)"
                            srcSet={activePortrait.srcset}
                            sizes="100vw"
                            type="image/webp"
                            width={activePortrait.width}
                            height={activePortrait.height}
                          />
                        </>
                      )}
                      <img
                        ref={stageImgRef}
                        src={activePhoto.src}
                        srcSet={activePhoto.srcset}
                        sizes="(min-width: 900px) calc(100vw - 48px), 100vw"
                        alt={activePortrait?.alt || activePhoto.alt}
                        width={activePhoto.width}
                        height={activePhoto.height}
                        fetchPriority="high"
                        loading="eager"
                        decoding="sync"
                        className="hero-lcp-base w-full h-full object-cover"
                      />
                    </picture>
                    {isClipActive && activePhoto.clip && (
                      <video
                        ref={stageVideoRef}
                        src={activePhoto.clip.src}
                        poster={activePhoto.clip.poster}
                        width={activePhoto.clip.width}
                        height={activePhoto.clip.height}
                        muted
                        loop
                        playsInline
                        autoPlay
                        preload="auto"
                        disablePictureInPicture
                        aria-hidden="true"
                        onCanPlay={() => setIsAmbientReady(true)}
                        onPlaying={() => setIsAmbientReady(true)}
                        className={`hero-lcp-video absolute inset-0 w-full h-full object-cover pointer-events-none transition-opacity duration-500 ease-apple ${
                          isAmbientReady ? "opacity-100" : "opacity-0"
                        }`}
                      />
                    )}
                  </div>
                </div>
                {isClipActive && isAmbientReady && (
                  <button
                    type="button"
                    aria-pressed={isAmbientPausedByUser}
                    aria-label={isAmbientPausedByUser ? "Putar kembali video latar" : "Jeda video latar"}
                    onClick={() => setIsAmbientPausedByUser((prev) => !prev)}
                    className="hero-glass-pill absolute bottom-3.5 right-3.5 min-[900px]:bottom-5 min-[900px]:right-5 z-[5] w-11 h-11 rounded-full text-[var(--brand-900)] flex items-center justify-center shadow-[var(--shadow-sm)] transition-[transform,opacity] duration-200 ease-apple hover:scale-105 active:scale-95"
                  >
                    {isAmbientPausedByUser ? (
                      <Play className="w-4 h-4 fill-current ml-0.5" strokeWidth={1.5} aria-hidden="true" />
                    ) : (
                      <Pause className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
                    )}
                  </button>
                )}
              </div>

              {activePhoto.caption && (
                <figcaption
                  data-hero-caption
                  className={[
                    "sr-only min-[900px]:not-sr-only hero-colophon-fade hero-m-caption text-[13px] leading-[1.4]",
                    "min-[900px]:col-start-2 min-[900px]:col-span-1 min-[900px]:row-start-2 min-[900px]:mt-0 min-[900px]:border-t-0 min-[900px]:pt-[28px] min-[900px]:pr-[215px] min-[900px]:text-[14px] min-[900px]:max-w-[48ch] line-clamp-2",
                    subtitleColorClass,
                  ].join(" ")}
                >
                  {activePhoto.caption}
                </figcaption>
              )}
            </figure>

            {/* 4. STATS LEDGER (compact 3-col strip at bottom of <900px Viewport 1; colophon >=900px) */}
            <div
              data-hero-stats
              className="hero-m-stats min-[900px]:col-span-1 min-[900px]:col-start-1 min-[900px]:row-start-2 min-[900px]:mt-0"
            >
              <FactList
                items={heroFacts}
                surface={surface}
                size="md"
                layout="colophon"
                mobileLedger
                reveal={false}
                odometer={activeMotion?.odometer !== false}
                introManaged={Boolean(activeMotion?.intro)}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Section F: Cover Sheet rising cleanly over pinned hero */}
      <div
        ref={coverSheetRef}
        data-cover-sheet={coverActive ? "active" : "static"}
        className={`hero-cover-sheet ${coverActive ? "hero-cover-sheet-active" : ""}`.trim()}
      >
        <div className="w-full max-[899px]:px-[var(--hero-pad-x)] min-[900px]:w-[var(--hero-width,min(var(--nav-max),calc(100%-32px)))] mx-auto pt-6 pb-5 min-[600px]:pt-9 min-[900px]:pt-[clamp(48px,6vw,72px)] min-[900px]:pb-[var(--hero-pb)]">
          {activePhoto.caption && (
            <p
              aria-hidden="true"
              className={`min-[900px]:hidden text-[13px] leading-[1.45] pb-4 mb-4 border-b-[0.5px] ${partnerBorderClass} ${subtitleColorClass}`}
            >
              {activePhoto.caption}
            </p>
          )}
          {renderPartnerLine()}
        </div>
        {children}
      </div>

      {renderVideoModal()}
    </section>
  );
}
