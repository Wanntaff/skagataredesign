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
import { Play, X, ExternalLink } from "lucide-react";
import { useCMS } from "@/lib/store";
import Eyebrow from "@/components/ui/Eyebrow";
import FactList, { FactItem } from "@/components/ui/FactList";
import {
  heroPhoto,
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
  /** Optional replay counter for dev preview story */
  introTriggerKey?: number;
}

const DUDIKA_PARTNERS = [
  "MODENA Technical School",
  "Penyaluran Teknisi Jepang",
  "LSP P1 BNSP",
] as const;

const BARISAN_OFFSETS_DESKTOP = [28, 16, 36, 22, 32, 12, 26, 18] as const;
const BARISAN_OFFSETS_MOBILE = [28, 16, 36, 22, 32] as const;
const BARISAN_STORAGE_KEY = "skagata_hero_barisan_seen";

function buildCutoutPhotoPath(
  w: number,
  h: number,
  cw: number,
  ch: number,
  rOut: number,
  rIn: number
): string {
  const safeCW = Math.max(rOut + rIn + 8, Math.min(cw, w - rOut - 8));
  const safeCH = Math.max(rIn + 16, Math.min(ch, h - rOut - 8));
  const yTop = h - safeCH;
  return [
    `M ${rOut},0`,
    `L ${w - rOut},0`,
    `A ${rOut},${rOut} 0 0 1 ${w},${rOut}`,
    `L ${w},${h - rOut}`,
    `A ${rOut},${rOut} 0 0 1 ${w - rOut},${h}`,
    `L ${safeCW + rIn},${h}`,
    `A ${rIn},${rIn} 0 0 1 ${safeCW},${h - rIn}`,
    `L ${safeCW},${yTop + rIn}`,
    `A ${rIn},${rIn} 0 0 0 ${safeCW - rIn},${yTop}`,
    `L ${rOut},${yTop}`,
    `A ${rOut},${rOut} 0 0 1 0,${yTop - rOut}`,
    `L 0,${rOut}`,
    `A ${rOut},${rOut} 0 0 1 ${rOut},0`,
    "Z",
  ].join(" ");
}

export default function HeroSection({
  surface = "light",
  headingId = "hero-heading",
  photoConfig = heroPhoto,
  silhouetteOverride,
  forceTypographic = false,
  introTriggerKey,
}: HeroSectionProps) {
  const { activeVideoId, schoolInfo, majors } = useCMS();
  const videoId = activeVideoId || "tJhzVg7Nq4g";

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalEmbedLoaded, setModalEmbedLoaded] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const [isDesktopBreakpoint, setIsDesktopBreakpoint] = useState(false);
  const [isMobileNarrow, setIsMobileNarrow] = useState(false);

  const [cutoutClipPath, setCutoutClipPath] = useState<string | null>(null);
  const [cutoutPathSvg, setCutoutPathSvg] = useState<{
    w: number;
    h: number;
    d: string;
  } | null>(null);

  const [showBarisan, setShowBarisan] = useState(false);
  const barisanStartedRef = useRef(false);

  const sectionRef = useRef<HTMLElement>(null);
  const stageMediaRef = useRef<HTMLDivElement>(null);
  const stageImgRef = useRef<HTMLImageElement>(null);
  const cutoutBlockRef = useRef<HTMLDivElement>(null);
  const modalRef = useRef<HTMLDivElement>(null);
  const modalCloseRef = useRef<HTMLButtonElement>(null);
  const heroTriggerRef = useRef<HTMLButtonElement>(null);
  const lastTriggerRef = useRef<HTMLButtonElement | null>(null);

  const isDark = surface === "dark";
  const isValidPhoto = !forceTypographic && hasValidHeroPhoto(photoConfig);
  const activePhoto = isValidPhoto ? photoConfig : null;
  const activeSilhouette: HeroSilhouetteMode =
    silhouetteOverride || activePhoto?.silhouette || "cutout";

  // Dev-time validator (console.warn only, never throws, inert in production)
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" && !forceTypographic) {
      validateHeroPhoto(photoConfig);
    }
  }, [photoConfig, forceTypographic]);

  // Motion & responsive listeners
  useEffect(() => {
    if (typeof window === "undefined") return;
    const mqReduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const mqDesktop = window.matchMedia("(min-width: 900px)");
    const mqMobile = window.matchMedia("(max-width: 599px)");

    const syncFlags = () => {
      setPrefersReducedMotion(mqReduced.matches);
      setIsDesktopBreakpoint(mqDesktop.matches);
      setIsMobileNarrow(mqMobile.matches);
    };
    syncFlags();

    mqReduced.addEventListener("change", syncFlags);
    mqDesktop.addEventListener("change", syncFlags);
    mqMobile.addEventListener("change", syncFlags);
    return () => {
      mqReduced.removeEventListener("change", syncFlags);
      mqDesktop.removeEventListener("change", syncFlags);
      mqMobile.removeEventListener("change", syncFlags);
    };
  }, []);

  // Measure actual Navbar edges + logo mark X so --hero-edge & text align <= 0.5px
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

      sectionEl.style.setProperty("--hero-edge", `${pillRect.left}px`);
      sectionEl.style.setProperty("--hero-width", `${pillRect.width}px`);
      sectionEl.style.setProperty("--hero-nav-bottom", `${pillRect.bottom}px`);
      if (logoRect) {
        const offset = Math.max(8, Math.round(logoRect.left - pillRect.left));
        sectionEl.style.setProperty("--hero-logo-offset", `${offset}px`);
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
  }, []);

  // Pixel-clean Cutout vector clipPath synchronized with Stage & Cutout ResizeObserver
  useLayoutEffect(() => {
    if (!activePhoto || activeSilhouette !== "cutout" || !isDesktopBreakpoint) {
      setCutoutClipPath(null);
      setCutoutPathSvg(null);
      return;
    }

    const stageEl = stageMediaRef.current;
    const cutoutEl = cutoutBlockRef.current;
    if (!stageEl || !cutoutEl) return;

    const computeCutout = () => {
      const stageRect = stageEl.getBoundingClientRect();
      const cutRect = cutoutEl.getBoundingClientRect();
      const w = stageRect.width;
      const h = stageRect.height;
      const cw = cutRect.width;
      const ch = cutRect.height;
      if (w < 100 || h < 100 || cw < 100 || ch < 40) return;

      const d = buildCutoutPhotoPath(w, h, cw, ch, 36, 28);
      setCutoutClipPath(`path('${d}')`);
      setCutoutPathSvg({ w, h, d });
    };

    computeCutout();

    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== "undefined") {
      ro = new ResizeObserver(computeCutout);
      ro.observe(stageEl);
      ro.observe(cutoutEl);
    }
    window.addEventListener("resize", computeCutout, { passive: true });
    if (document.fonts?.ready) {
      document.fonts.ready.then(computeCutout).catch(() => {});
    }

    return () => {
      if (ro) ro.disconnect();
      window.removeEventListener("resize", computeCutout);
    };
  }, [activePhoto, activeSilhouette, isDesktopBreakpoint]);

  // Signature "Barisan" Intro: runs once per session (or on explicit dev preview replay)
  useEffect(() => {
    if (!activePhoto || activePhoto.intro === false) {
      document.documentElement.classList.remove("hero-barisan-pending");
      setShowBarisan(false);
      return;
    }

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      document.documentElement.classList.remove("hero-barisan-pending");
      setShowBarisan(false);
      return;
    }

    const isForcedReplay = typeof introTriggerKey === "number" && introTriggerKey > 0;
    const hasPendingHeadFlag = document.documentElement.classList.contains(
      "hero-barisan-pending"
    );

    let navIsBF = false;
    try {
      const navEntries = performance.getEntriesByType?.("navigation") as
        | PerformanceNavigationTiming[]
        | undefined;
      navIsBF = navEntries?.[0]?.type === "back_forward";
    } catch {}

    let alreadySeen = false;
    try {
      alreadySeen = sessionStorage.getItem(BARISAN_STORAGE_KEY) === "1";
    } catch {}

    if (isForcedReplay) {
      document.documentElement.classList.add("hero-barisan-pending");
    } else if (barisanStartedRef.current || navIsBF || (alreadySeen && !hasPendingHeadFlag)) {
      document.documentElement.classList.remove("hero-barisan-pending");
      setShowBarisan(false);
      return;
    }

    barisanStartedRef.current = true;
    setShowBarisan(true);

    try {
      sessionStorage.setItem(BARISAN_STORAGE_KEY, "1");
    } catch {}

    const cleanupTimer = window.setTimeout(() => {
      document.documentElement.classList.remove("hero-barisan-pending");
      setShowBarisan(false);
    }, 1020);

    return () => {
      window.clearTimeout(cleanupTimer);
    };
  }, [activePhoto, introTriggerKey]);

  // Fallback scrollScale 1.00 -> 1.05 over first 70vh if CSS scroll() timeline is unsupported
  useEffect(() => {
    const imgEl = stageImgRef.current;
    if (!imgEl || !activePhoto || activePhoto.scrollScale === false || prefersReducedMotion) {
      if (imgEl) imgEl.style.transform = "";
      return;
    }

    const supportsScrollTimeline =
      typeof CSS !== "undefined" &&
      typeof CSS.supports === "function" &&
      CSS.supports("animation-timeline", "scroll()");

    if (supportsScrollTimeline) {
      imgEl.style.transform = "";
      return;
    }

    let rafId: number | null = null;
    const updateScrollScale = () => {
      rafId = null;
      if (!stageImgRef.current) return;
      const limit = Math.max(1, (window.innerHeight || 800) * 0.7);
      const progress = Math.max(0, Math.min(1, window.scrollY / limit));
      const scale = 1 + progress * 0.05;
      stageImgRef.current.style.transform = `scale(${scale.toFixed(4)})`;
    };

    const onScroll = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(updateScrollScale);
    };

    updateScrollScale();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, [activePhoto, prefersReducedMotion]);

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

  // Renders Shared Partner Line Footer Block
  const renderPartnerLine = (extraClass = "") => (
    <div
      data-hero-partners
      className={`text-center ${extraClass}`.trim()}
    >
      <Eyebrow as="p" surface={surface} className="text-center mb-3">
        Jejaring kemitraan DUDIKA
      </Eyebrow>

      <ul
        role="list"
        className={`flex flex-col sm:flex-row flex-wrap items-center justify-center gap-y-2 text-[17px] font-medium leading-[1.4] ${partnerTextColorClass}`}
      >
        {DUDIKA_PARTNERS.map((partner, idx) => (
          <li key={partner} className="flex items-center justify-center">
            {idx > 0 && (
              <span
                aria-hidden="true"
                className={`hidden sm:inline-block w-[0.5px] h-4 mx-5 ${partnerDividerClass}`}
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
    );
  }

  // ---------------------------------------------------------------------------
  // CONCEPT "FORMASI": Cutout Silhouette (default) + Card Fallback + Mobile
  // ---------------------------------------------------------------------------
  const isCardSilhouette = activeSilhouette === "card";
  const focalDesktop = `${activePhoto.focal.x}% ${activePhoto.focal.y}%`;
  const focalMobile = activePhoto.focalMobile
    ? `${activePhoto.focalMobile.x}% ${activePhoto.focalMobile.y}%`
    : focalDesktop;
  const activeFocal = isDesktopBreakpoint ? focalDesktop : focalMobile;

  const ranks = isMobileNarrow ? BARISAN_OFFSETS_MOBILE : BARISAN_OFFSETS_DESKTOP;
  const rankCount = ranks.length;

  const upperSurfaceClass = isDark
    ? "hero-formasi-upper hero-formasi-dark text-[var(--text-dark)]"
    : "hero-formasi-upper text-[var(--text)] dark:text-[var(--text-dark)]";

  return (
    <section
      ref={sectionRef}
      id={isDark ? undefined : "beranda"}
      data-hero-mode={isCardSilhouette ? "formasi-card" : "formasi-cutout"}
      data-clip-ready={
        !isCardSilhouette && cutoutClipPath ? "true" : undefined
      }
      aria-labelledby={headingId}
      className={`${upperSurfaceClass} pt-[calc(var(--hero-nav-bottom)+var(--hero-gap))] w-full max-w-full`}
    >
      {/* Flat Hero Band (Navbar -> Colophon bottom) */}
      <div className="hero-formasi-grid">
        {/* 1. TEXT BLOCK (DOM first -> Eyebrow, 2-line H1, Subtitle, CTA) */}
        <div
          ref={cutoutBlockRef}
          data-hero-cutout
          className={
            isCardSilhouette
              ? [
                  "contents",
                  "min-[900px]:flex min-[900px]:flex-col min-[900px]:items-start",
                  "min-[900px]:col-span-1 min-[900px]:col-start-1 min-[900px]:row-start-1 min-[900px]:self-end min-[900px]:z-10",
                  "min-[900px]:m-6 min-[900px]:p-8 min-[900px]:rounded-[28px] min-[900px]:bg-[var(--hero-bg)] min-[900px]:border-[0.5px] min-[900px]:border-[var(--hairline)] min-[900px]:shadow-[var(--shadow-card)]",
                ].join(" ")
              : [
                  "contents",
                  "min-[900px]:flex min-[900px]:flex-col min-[900px]:items-start",
                  "min-[900px]:col-start-1 min-[900px]:row-start-1 min-[900px]:self-end min-[900px]:z-10",
                  "min-[900px]:relative min-[900px]:pl-[var(--hero-logo-offset)] min-[900px]:pr-8 min-[900px]:pt-10 min-[900px]:pb-8",
                  cutoutClipPath
                    ? "min-[900px]:bg-transparent"
                    : "hero-cutout-corner-tl hero-cutout-corner-br min-[900px]:bg-[var(--hero-bg)] min-[900px]:rounded-tr-[var(--hero-r-in)]",
                ].join(" ")
          }
        >
          {/* Eyebrow + Gold accent bar */}
          <div
            data-hero-eyebrow
            style={{ animationDelay: "0ms" }}
            className="hero-barisan-text-item col-span-2 row-start-3 pt-7 min-[900px]:pt-0 inline-flex flex-col items-start gap-2"
          >
            <span className={`text-[15px] font-semibold leading-[1.35] ${eyebrowColorClass}`}>
              Pusat Keunggulan
            </span>
            <span aria-hidden="true" className="w-6 h-[2px] rounded-full bg-[var(--gold-500)]" />
          </div>

          {/* Two-line H1 broken cleanly after "3" */}
          <h1
            id={headingId}
            style={{ animationDelay: "60ms" }}
            className={`hero-barisan-text-item col-span-2 row-start-4 mt-4 font-display font-semibold text-[clamp(40px,7.2vw,56px)] min-[900px]:text-[clamp(44px,min(5.2vw,8vh),76px)] leading-[1.04] tracking-[-0.03em] [text-wrap:balance] ${h1ColorClass}`}
          >
            SMK Negeri 3 <br aria-hidden="true" />
            Yogyakarta
          </h1>

          {/* Subtitle */}
          <p
            style={{ animationDelay: "120ms" }}
            className={`hero-barisan-text-item col-span-2 row-start-5 mt-4 text-[19px] leading-[1.45] max-w-[40ch] font-normal ${subtitleColorClass}`}
          >
            Sekolah berbasis ketarunaan, kewirausahaan, teknologi &amp; budaya.
          </p>

          {/* Primary Pill CTA ("Info SPMB 2026") */}
          <div
            style={{ animationDelay: "180ms" }}
            className="hero-barisan-text-item col-start-1 row-start-6 mt-7 min-[900px]:mt-7"
          >
            <Link
              href="/kabar?category=SPMB"
              className="inline-flex items-center justify-center h-[52px] min-h-[44px] px-7 rounded-full bg-[var(--brand-600)] hover:bg-[var(--brand-500)] text-[var(--brand-on-fill)] text-[15px] font-semibold shadow-[var(--shadow-brand)] transition-[background-color,transform,box-shadow] duration-200 ease-apple active:scale-[0.98] whitespace-nowrap"
            >
              Info SPMB 2026
            </Link>
          </div>
        </div>

        {/* 2. PHOTO STAGE & CAPTION (<figure>) */}
        <figure className="contents">
          <div
            ref={stageMediaRef}
            data-hero-stage
            style={
              !isCardSilhouette && cutoutClipPath
                ? { clipPath: cutoutClipPath }
                : undefined
            }
            className={[
              "hero-stage-media relative overflow-hidden bg-[var(--sage-100)] dark:bg-[#15241C]",
              "col-span-2 row-start-1 w-full aspect-square min-[601px]:aspect-[16/10] rounded-[28px] border-[0.5px] border-[var(--hairline)]",
              "min-[900px]:col-span-full min-[900px]:row-start-1 min-[900px]:h-full min-[900px]:aspect-auto min-[900px]:rounded-[36px] min-[900px]:border-0",
            ].join(" ")}
          >
            {/* Primary LCP Photo (zero overlay/tint/badge) */}
            <img
              ref={stageImgRef}
              src={activePhoto.src}
              srcSet={activePhoto.srcset}
              sizes="(min-width: 900px) calc(100vw - 48px), calc(100vw - 32px)"
              alt={activePhoto.alt}
              width={activePhoto.width}
              height={activePhoto.height}
              fetchPriority="high"
              loading="eager"
              decoding="sync"
              style={{
                objectPosition: activeFocal,
                transformOrigin: activeFocal,
              }}
              className={`hero-lcp-base w-full h-full object-cover ${
                activePhoto.scrollScale !== false && !prefersReducedMotion
                  ? "hero-formasi-scroll-scale"
                  : ""
              }`}
            />

            {/* Signature "Barisan" Intro Ranks (DOM removed once animation completes) */}
            {showBarisan && (
              <div
                aria-hidden="true"
                data-barisan-intro
                style={{
                  gridTemplateColumns: `repeat(${rankCount}, minmax(0, 1fr))`,
                }}
                className="hero-barisan-stage absolute inset-0 z-10 grid bg-[var(--sage-100)] dark:bg-[#15241C] pointer-events-none"
              >
                {ranks.map((offsetPx, idx) => (
                  <div
                    key={idx}
                    style={
                      {
                        "--rank-offset": `${offsetPx}px`,
                        animationDelay: `${idx * 55}ms`,
                      } as React.CSSProperties
                    }
                    className="hero-barisan-rank relative h-full overflow-hidden"
                  >
                    <img
                      src={activePhoto.src}
                      srcSet={activePhoto.srcset}
                      sizes="(min-width: 900px) calc(100vw - 48px), calc(100vw - 32px)"
                      alt=""
                      width={activePhoto.width}
                      height={activePhoto.height}
                      decoding="sync"
                      style={{
                        width: `${rankCount * 100}%`,
                        left: `-${idx * 100}%`,
                        objectPosition: activeFocal,
                      }}
                      className="absolute top-0 h-full max-w-none object-cover"
                    />
                  </div>
                ))}
              </div>
            )}

            {/* Forced-colors outline helper so Stage boundary remains sharp in Windows High Contrast */}
            {cutoutPathSvg && (
              <svg
                aria-hidden="true"
                viewBox={`0 0 ${cutoutPathSvg.w} ${cutoutPathSvg.h}`}
                preserveAspectRatio="none"
                className="hero-forced-outline hidden absolute inset-0 w-full h-full pointer-events-none z-20"
              >
                <path
                  d={cutoutPathSvg.d}
                  fill="none"
                  stroke="CanvasText"
                  strokeWidth="2"
                />
              </svg>
            )}
          </div>

          {/* Caption (Mobile: below photo row 2 | Desktop: Colophon Right left-aligned to cutout right edge) */}
          {activePhoto.caption && (
            <figcaption
              data-hero-caption
              className={[
                "col-span-2 row-start-2 mt-3 text-[13px] leading-[1.4]",
                "min-[900px]:col-start-2 min-[900px]:col-span-1 min-[900px]:row-start-2 min-[900px]:mt-0 min-[900px]:pt-[28px] min-[900px]:pr-[215px] min-[900px]:text-[14px] min-[900px]:max-w-[48ch] line-clamp-2",
                subtitleColorClass,
              ].join(" ")}
            >
              {activePhoto.caption}
            </figcaption>
          )}
        </figure>

        {/* 3. STATS ROW (Mobile row 7 -> Desktop Colophon Left directly beneath Cutout) */}
        <div
          data-hero-stats
          className="col-span-2 row-start-7 mt-9 min-[900px]:col-span-1 min-[900px]:col-start-1 min-[900px]:row-start-2 min-[900px]:mt-0 min-[900px]:pr-7"
        >
          <FactList
            items={heroFacts}
            surface={surface}
            size="md"
            layout="colophon"
            reveal={false}
          />
        </div>

        {/* 4. VIDEO CONTROL (Mobile: inline beside Info SPMB in row 6 | Desktop: right edge of Colophon Right) */}
        <div
          data-hero-video-control
          className="col-start-2 row-start-6 mt-7 justify-self-start min-[900px]:col-start-2 min-[900px]:row-start-2 min-[900px]:mt-0 min-[900px]:pt-[22px] min-[900px]:justify-self-end min-[900px]:self-start"
        >
          <button
            ref={heroTriggerRef}
            type="button"
            onClick={() => openVideoModal(heroTriggerRef.current)}
            className={`group inline-flex items-center gap-2.5 min-h-[44px] py-1 text-[15px] min-[900px]:text-[16px] font-semibold transition-colors duration-200 whitespace-nowrap ${videoLabelColorClass}`}
          >
            <span
              aria-hidden="true"
              className="inline-flex items-center justify-center min-[900px]:w-10 min-[900px]:h-10 min-[900px]:rounded-full min-[900px]:bg-[var(--brand-600)] min-[900px]:text-white transition-transform duration-200 ease-apple group-hover:scale-[1.06] motion-reduce:transform-none"
            >
              <Play className="w-4 h-4 fill-current shrink-0 min-[900px]:ml-0.5" strokeWidth={1.5} />
            </span>
            <span className="group-hover:underline underline-offset-4">
              Putar video profil
            </span>
          </button>
        </div>
      </div>

      {/* Gradient Band strictly BELOW Colophon through Partner Line */}
      <div className="hero-formasi-partner-grad pt-[clamp(56px,6vw,88px)] pb-[var(--hero-pb)]">
        <div className="w-[var(--hero-width,min(var(--nav-max),calc(100%-32px)))] mx-auto">
          {renderPartnerLine()}
        </div>
      </div>

      {renderVideoModal()}
    </section>
  );
}
