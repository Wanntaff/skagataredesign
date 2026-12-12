"use client";

import React, { useState, useEffect, useRef, useCallback, useMemo } from "react";
import Link from "next/link";
import { Play, X, ExternalLink } from "lucide-react";
import { useCMS } from "@/lib/store";
import Eyebrow from "@/components/ui/Eyebrow";
import FactList, { FactItem } from "@/components/ui/FactList";
import {
  heroMedia,
  HeroMediaConfig,
  HeroTileAsset,
  HeroTileSlot,
  hasCompleteBentoTiles,
  validateHeroMedia,
} from "@/lib/heroMedia";

export interface HeroSectionProps {
  surface?: "light" | "dark";
  headingId?: string;
  mediaConfig?: HeroMediaConfig;
}

const IS_DEV = process.env.NODE_ENV !== "production";

/**
 * Optional copy variant behind flag (OFF by default, pending school confirmation).
 * When false: Eyebrow = "Pusat Keunggulan", H1 = "SMK Negeri 3 Yogyakarta".
 */
const HERO_COPY_VARIANT_MOTTO_FIRST = false;

const DUDIKA_PARTNERS = [
  "MODENA Technical School",
  "Penyaluran Teknisi Jepang",
  "LSP P1 BNSP",
] as const;

const DEV_SLOT_LABELS: Record<HeroTileSlot, string> = {
  a: "Slot A · Foto utama (>= 2400px, 4:3)",
  b: "Slot B · Bengkel & praktik (>= 1600px)",
  c: "Slot C · Aktivitas taruna (>= 1600px)",
  d: "Slot D · Potret siswa (>= 1600px)",
};

export default function HeroSection({
  surface = "light",
  headingId = "hero-heading",
  mediaConfig = heroMedia,
}: HeroSectionProps) {
  const { activeVideoId, schoolInfo, majors } = useCMS();
  const videoId = activeVideoId || "tJhzVg7Nq4g";

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalEmbedLoaded, setModalEmbedLoaded] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const [bentoRevealed, setBentoRevealed] = useState(false);
  const [clipInView, setClipInView] = useState(true);
  const [tabVisible, setTabVisible] = useState(true);

  const [isDevSlotPreview, setIsDevSlotPreview] = useState(
    () =>
      IS_DEV &&
      process.env.NEXT_PUBLIC_HERO_SLOT_PREVIEW === "true"
  );

  const bentoWrapRef = useRef<HTMLDivElement>(null);
  const clipVideoRef = useRef<HTMLVideoElement>(null);
  const modalRef = useRef<HTMLDivElement>(null);
  const modalCloseRef = useRef<HTMLButtonElement>(null);
  const heroTriggerRef = useRef<HTMLButtonElement>(null);
  const tileTriggerRef = useRef<HTMLButtonElement>(null);
  const lastTriggerRef = useRef<HTMLButtonElement | null>(null);

  const isDark = surface === "dark";
  const hasRealBento = hasCompleteBentoTiles(mediaConfig);
  const showDevPlaceholders = IS_DEV && isDevSlotPreview && !hasRealBento;
  const isBentoMode = hasRealBento || showDevPlaceholders;

  // Dev-time validator & dev slot preview query activation (strictly inert in production)
  useEffect(() => {
    if (!IS_DEV) return;
    validateHeroMedia(mediaConfig);
    const params = new URLSearchParams(window.location.search);
    if (
      params.get("heroPreview") === "bento" ||
      process.env.NEXT_PUBLIC_HERO_SLOT_PREVIEW === "true"
    ) {
      setIsDevSlotPreview(true);
    }
  }, [mediaConfig]);

  // Reduced motion & page visibility listeners
  useEffect(() => {
    if (typeof window === "undefined") return;
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    setPrefersReducedMotion(motionQuery.matches);

    const onMotionChange = (e: MediaQueryListEvent) =>
      setPrefersReducedMotion(e.matches);
    const onVisibilityChange = () =>
      setTabVisible(!document.hidden);

    motionQuery.addEventListener("change", onMotionChange);
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => {
      motionQuery.removeEventListener("change", onMotionChange);
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, []);

  // Bento reveal once & scroll-scale fallback when CSS animation-timeline: view() is unsupported
  useEffect(() => {
    if (!isBentoMode) return;
    const el = bentoWrapRef.current;
    if (!el) return;

    if (prefersReducedMotion || typeof IntersectionObserver === "undefined") {
      setBentoRevealed(true);
      el.style.transform = "";
      return;
    }

    const revealObserver = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setBentoRevealed(true);
          setClipInView(true);
          revealObserver.disconnect();
        }
      },
      { threshold: 0.08 }
    );
    revealObserver.observe(el);

    const clipObserver = new IntersectionObserver(
      ([entry]) => setClipInView(entry.isIntersecting),
      { threshold: 0.08 }
    );
    clipObserver.observe(el);

    const supportsViewTimeline =
      typeof CSS !== "undefined" &&
      typeof CSS.supports === "function" &&
      CSS.supports("animation-timeline", "view()");

    if (supportsViewTimeline) {
      el.style.transform = "";
      return () => {
        revealObserver.disconnect();
        clipObserver.disconnect();
      };
    }

    let rafId: number | null = null;
    const updateScale = () => {
      rafId = null;
      if (!bentoWrapRef.current) return;
      const rect = bentoWrapRef.current.getBoundingClientRect();
      const vh = window.innerHeight || 800;
      const progress = Math.max(0, Math.min(1, (vh - rect.top) / (vh * 0.55)));
      const scale = 0.94 + progress * 0.06;
      bentoWrapRef.current.style.transform = `scale(${scale.toFixed(4)})`;
    };

    const onScroll = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(updateScale);
    };

    updateScale();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      revealObserver.disconnect();
      clipObserver.disconnect();
      window.removeEventListener("scroll", onScroll);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, [isBentoMode, prefersReducedMotion]);

  // Manage Tile A ambient clip only when explicitly enabled
  const clipEnabled = Boolean(
    hasRealBento && mediaConfig.clip?.enabled && mediaConfig.clip?.src
  );

  useEffect(() => {
    const vid = clipVideoRef.current;
    if (!vid) return;
    vid.muted = true;
    vid.defaultMuted = true;
    if (clipEnabled && clipInView && tabVisible && !prefersReducedMotion) {
      vid.play().catch(() => {});
    } else {
      vid.pause();
    }
  }, [clipEnabled, clipInView, tabVisible, prefersReducedMotion]);

  // Build traceable stats (exclude unverified hard-coded "120+" partner counts)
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

  const eyebrowLabel = HERO_COPY_VARIANT_MOTTO_FIRST
    ? "SMK Negeri 3 Yogyakarta"
    : "Pusat Keunggulan";
  const heroHeadline = HERO_COPY_VARIANT_MOTTO_FIRST
    ? "Terampil, berkarakter, berbudaya."
    : "SMK Negeri 3 Yogyakarta";

  const surfaceClass = isDark
    ? "hero-surface-dark text-[var(--text-dark)]"
    : "hero-surface-light text-[var(--text)] dark:text-[var(--text-dark)]";

  const h1ColorClass = isDark
    ? "text-[var(--text-dark)]"
    : "text-[var(--brand-900)] dark:text-[var(--text-dark)]";

  const subtitleColorClass = isDark
    ? "text-[var(--text-2-dark)]"
    : "text-[var(--text-2)] dark:text-[var(--text-2-dark)]";

  const eyebrowColorClass = isDark
    ? "text-[var(--brand-400-dark)]"
    : "text-[var(--brand-700)] dark:text-[var(--brand-400-dark)]";

  const secondaryLinkColorClass = isDark
    ? "text-[var(--brand-400-dark)] hover:text-[var(--text-dark)]"
    : "text-[var(--brand-700)] hover:text-[var(--brand-600)] dark:text-[var(--brand-400-dark)]";

  const partnerTextColorClass = isDark
    ? "text-[var(--text-dark)]"
    : "text-[var(--text)] dark:text-[var(--text-dark)]";

  const partnerDividerClass = isDark
    ? "bg-[var(--hairline-dark)]"
    : "bg-[var(--hairline)] dark:bg-[var(--hairline-dark)]";

  const hairlineTileClass = isDark
    ? "border-[var(--hairline-dark)]"
    : "border-[var(--hairline)] dark:border-[var(--hairline-dark)]";

  const tileRevealStyle = (delayIndex: number): React.CSSProperties | undefined =>
    prefersReducedMotion ? undefined : { transitionDelay: `${delayIndex * 60}ms` };

  const tileRevealClass = prefersReducedMotion
    ? "opacity-100 translate-y-0"
    : bentoRevealed
      ? "opacity-100 translate-y-0 transition-[opacity,transform,box-shadow] duration-[600ms] ease-apple"
      : "opacity-0 translate-y-6 transition-[opacity,transform,box-shadow] duration-[600ms] ease-apple";

  const tileDAsset = mediaConfig.tiles.d;
  const hasTileD = Boolean(tileDAsset?.src) || showDevPlaceholders;

  const modalPosterSharp = Boolean(
    mediaConfig.clip?.poster &&
      (mediaConfig.clip.posterWidth ?? 0) >= 1280 &&
      mediaConfig.clip.logoFree
  );

  const renderTileContent = (
    slot: HeroTileSlot,
    asset: HeroTileAsset | undefined,
    sizes: string,
    isLeadTile: boolean
  ) => {
    if (showDevPlaceholders || !asset?.src) {
      return (
        <div
          data-dev-slot={slot}
          className="w-full h-full bg-[var(--sage-100)] dark:bg-[#15241C] flex items-center justify-center p-5 text-center"
        >
          <span className="text-[13px] font-medium text-[var(--text-2)] dark:text-[var(--text-2-dark)]">
            {DEV_SLOT_LABELS[slot]}
          </span>
        </div>
      );
    }

    return (
      <>
        <img
          src={asset.src}
          srcSet={asset.srcset}
          sizes={sizes}
          alt={asset.alt}
          width={asset.width}
          height={asset.height}
          fetchPriority={isLeadTile ? "high" : undefined}
          loading={isLeadTile ? "eager" : "lazy"}
          decoding={isLeadTile ? "sync" : "async"}
          style={{ objectPosition: asset.focal || "50% 45%" }}
          className={`w-full h-full object-cover ${
            isLeadTile || prefersReducedMotion
              ? ""
              : "transition-transform duration-[600ms] ease-apple group-hover:scale-[1.03]"
          }`}
        />

        {isLeadTile && clipEnabled && mediaConfig.clip && !prefersReducedMotion && (
          <video
            ref={clipVideoRef}
            src={mediaConfig.clip.src}
            poster={mediaConfig.clip.poster}
            autoPlay
            loop
            muted
            playsInline
            preload="none"
            aria-hidden="true"
            className="absolute inset-0 w-full h-full object-cover pointer-events-none"
          />
        )}
      </>
    );
  };

  return (
    <section
      id={isDark ? undefined : "beranda"}
      data-hero-mode={isBentoMode ? "bento" : "typographic"}
      data-dev-preview={showDevPlaceholders ? "true" : undefined}
      aria-labelledby={headingId}
      className={`${surfaceClass} pt-[calc(var(--nav-top)+var(--nav-h)+clamp(32px,3.6vw,52px))] pb-[var(--hero-pb)] w-full max-w-full`}
    >
      {/* 1. Centered Editorial Content Stack */}
      <div className="max-w-[1040px] mx-auto px-5 sm:px-6 text-center">
        <div
          data-hero-eyebrow
          className="inline-flex flex-col items-center gap-2"
        >
          <span
            className={`text-[15px] font-semibold leading-[1.35] tracking-normal ${eyebrowColorClass}`}
          >
            {eyebrowLabel}
          </span>
          <span
            aria-hidden="true"
            className="w-6 h-[2px] rounded-full bg-[var(--gold-500)]"
          />
        </div>

        <h1
          id={headingId}
          className={`mt-4 font-display font-semibold text-[clamp(40px,5.6vw,72px)] leading-[1.05] tracking-[-0.03em] [text-wrap:balance] mx-auto ${h1ColorClass}`}
        >
          {heroHeadline}
        </h1>

        <p
          className={`mt-4 text-[clamp(19px,1.55vw,21px)] leading-[1.45] max-w-[52ch] mx-auto font-normal ${subtitleColorClass}`}
        >
          Sekolah berbasis ketarunaan, kewirausahaan, teknologi &amp; budaya.
        </p>

        {/* Exactly Two Hero Actions */}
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
            className={`group inline-flex items-center gap-2 min-h-[44px] px-2 text-[15px] font-semibold transition-colors duration-200 ${secondaryLinkColorClass}`}
          >
            <Play className="w-4 h-4 fill-current shrink-0" strokeWidth={1.5} aria-hidden="true" />
            <span className="group-hover:underline underline-offset-4">
              Putar video profil
            </span>
          </button>
        </div>
      </div>

      {/* 2. Mode BENTO (rendered ONLY when real photos exist, or in dev with slot preview flag) */}
      {isBentoMode && (
        <div
          data-hero-bento
          className="mt-10 w-[min(1200px,calc(100%-48px))] mx-auto"
        >
          <div
            ref={bentoWrapRef}
            className="hero-bento-scroll md:grid md:grid-cols-12 md:gap-[14px] md:[grid-template-rows:repeat(2,clamp(200px,22vw,300px))]"
          >
            {/* Tile A: Columns 1-7, Rows 1-2 */}
            <div
              style={tileRevealStyle(0)}
              className={`relative w-full aspect-[16/10] md:aspect-auto md:col-span-7 md:row-span-2 rounded-[20px] md:rounded-[28px] border-[0.5px] ${hairlineTileClass} hero-bento-shadow overflow-hidden ${tileRevealClass}`}
            >
              {renderTileContent(
                "a",
                mediaConfig.tiles.a,
                "(min-width: 768px) 58vw, 100vw",
                true
              )}

              {/* Sole allowed control on Tile A (bottom-left 16px inset glass pill) */}
              <button
                ref={tileTriggerRef}
                type="button"
                onClick={() => openVideoModal(tileTriggerRef.current)}
                className="hero-glass-pill absolute bottom-4 left-4 inline-flex items-center gap-2 min-h-[44px] px-4 rounded-full text-[13px] sm:text-[14px] font-semibold text-[var(--brand-900)] shadow-[var(--shadow-sm)] transition-[transform,background-color] duration-200 ease-apple active:scale-[0.98]"
              >
                <Play className="w-3.5 h-3.5 fill-current shrink-0" strokeWidth={1.5} aria-hidden="true" />
                <span>Putar video profil</span>
              </button>
            </div>

            {/* Tiles B, C, D: Horizontal scroll-snap on mobile, grid slots on >=768px */}
            <div className="mt-3.5 flex gap-3 overflow-x-auto snap-x snap-mandatory hide-scrollbar md:contents">
              {/* Tile B: Columns 8-12, Row 1 */}
              <div
                style={tileRevealStyle(1)}
                className={`group shrink-0 w-[72%] aspect-[4/3] snap-start md:w-auto md:aspect-auto md:col-span-5 md:row-span-1 rounded-[20px] md:rounded-[28px] border-[0.5px] ${hairlineTileClass} hero-bento-shadow overflow-hidden md:hover:-translate-y-1 md:hover:shadow-[var(--shadow-float)] motion-reduce:transform-none ${tileRevealClass}`}
              >
                {renderTileContent(
                  "b",
                  mediaConfig.tiles.b,
                  "(min-width: 768px) 40vw, 72vw",
                  false
                )}
              </div>

              {/* Tile C: Columns 8-10 (or 8-12 when Tile D absent), Row 2 */}
              <div
                style={tileRevealStyle(2)}
                className={`group shrink-0 w-[72%] aspect-[4/3] snap-start md:w-auto md:aspect-auto ${
                  hasTileD ? "md:col-span-3" : "md:col-span-5"
                } md:row-span-1 rounded-[20px] md:rounded-[28px] border-[0.5px] ${hairlineTileClass} hero-bento-shadow overflow-hidden md:hover:-translate-y-1 md:hover:shadow-[var(--shadow-float)] motion-reduce:transform-none ${tileRevealClass}`}
              >
                {renderTileContent(
                  "c",
                  mediaConfig.tiles.c,
                  hasTileD
                    ? "(min-width: 768px) 25vw, 72vw"
                    : "(min-width: 768px) 40vw, 72vw",
                  false
                )}
              </div>

              {/* Tile D (optional portrait crop): Columns 11-12, Row 2 */}
              {hasTileD && (
                <div
                  style={tileRevealStyle(3)}
                  className={`group shrink-0 w-[72%] aspect-[4/3] snap-start md:w-auto md:aspect-auto md:col-span-2 md:row-span-1 rounded-[20px] md:rounded-[28px] border-[0.5px] ${hairlineTileClass} hero-bento-shadow overflow-hidden md:hover:-translate-y-1 md:hover:shadow-[var(--shadow-float)] motion-reduce:transform-none ${tileRevealClass}`}
                >
                  {renderTileContent(
                    "d",
                    tileDAsset,
                    "(min-width: 768px) 18vw, 72vw",
                    false
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 3. Stats Row (<FactList size="lg">) + Centered DUDIKA Partner Line */}
      <div
        data-hero-stats
        className={`w-[min(1200px,calc(100%-48px))] mx-auto ${
          isBentoMode ? "mt-12 sm:mt-14" : "mt-10 sm:mt-11"
        }`}
      >
        <FactList
          items={heroFacts}
          surface={surface}
          size="lg"
          reveal={isBentoMode}
        />

        {/* Calm Centered DUDIKA Partner Line */}
        <div
          data-hero-partners
          className="mt-[clamp(48px,6vw,72px)] text-center"
        >
          <Eyebrow
            as="p"
            surface={surface}
            className="text-center mb-3"
          >
            Jejaring kemitraan DUDIKA
          </Eyebrow>

          <ul
            role="list"
            className={`flex flex-col sm:flex-row flex-wrap items-center justify-center gap-y-2 text-[17px] font-medium leading-[1.4] ${partnerTextColorClass}`}
          >
            {DUDIKA_PARTNERS.map((partner, idx) => (
              <li
                key={partner}
                className="flex items-center justify-center"
              >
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
      </div>

      {/* 4. Accessible Video Modal Sheet (Radius 28, Solid/Sharp Click-to-Load YouTube-NoCookie Facade) */}
      {isModalOpen && (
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
                  {modalPosterSharp && mediaConfig.clip && (
                    <img
                      src={mediaConfig.clip.poster}
                      alt="Cuplikan Video Profil Resmi SMK Negeri 3 Yogyakarta"
                      width={1280}
                      height={720}
                      className="absolute inset-0 w-full h-full object-cover"
                    />
                  )}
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
      )}
    </section>
  );
}
