"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import Link from "next/link";
import { Play, X, ExternalLink } from "lucide-react";
import { useCMS } from "@/lib/store";

interface StatSpec {
  target: number;
  suffix: string;
  useGrouping: boolean;
  label: string;
}

function parseStatValue(rawValue: string, fallback: StatSpec): StatSpec {
  const digits = rawValue.replace(/[^\d]/g, "");
  const numeric = Number.parseInt(digits, 10);
  if (!Number.isFinite(numeric) || numeric <= 0) return fallback;
  const suffix = rawValue.includes("+") ? "+" : "";
  const useGrouping = numeric >= 1000 && !rawValue.trim().match(/^(19|20)\d{2}$/);
  return {
    target: numeric,
    suffix,
    useGrouping,
    label: fallback.label,
  };
}

function formatStat(value: number, spec: StatSpec): string {
  const formatted = spec.useGrouping
    ? value.toLocaleString("id-ID")
    : String(value);
  return `${formatted}${spec.suffix}`;
}

export default function HeroSection() {
  const { activeVideoId, schoolInfo } = useCMS();
  const videoId = activeVideoId || "tJhzVg7Nq4g";

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const [shouldMountVideo, setShouldMountVideo] = useState(false);
  const [videoReady, setVideoReady] = useState(false);
  const [mediaInView, setMediaInView] = useState(true);
  const [tabVisible, setTabVisible] = useState(true);
  const [hasCounted, setHasCounted] = useState(false);

  const mediaWrapperRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const statsRowRef = useRef<HTMLDivElement>(null);
  const modalRef = useRef<HTMLDivElement>(null);
  const modalCloseRef = useRef<HTMLButtonElement>(null);
  const heroTriggerRef = useRef<HTMLButtonElement>(null);
  const lastTriggerRef = useRef<HTMLButtonElement | null>(null);

  const baseStats: StatSpec[] = React.useMemo(() => {
    const cmsStats = schoolInfo?.stats || [];
    const findByKeyword = (kw: string, fallback: StatSpec) => {
      const match = cmsStats.find((s) =>
        s.label.toLowerCase().includes(kw)
      );
      if (!match) return fallback;
      return {
        ...parseStatValue(match.value, fallback),
        label: fallback.label,
      };
    };

    return [
      findByKeyword("program", {
        target: 8,
        suffix: "",
        useGrouping: false,
        label: "Program Keahlian",
      }),
      findByKeyword("siswa", {
        target: 2000,
        suffix: "+",
        useGrouping: true,
        label: "Siswa Aktif",
      }),
      findByKeyword("berdiri", {
        target: 1952,
        suffix: "",
        useGrouping: false,
        label: "Berdiri sejak",
      }),
      findByKeyword("mitra", {
        target: 120,
        suffix: "+",
        useGrouping: false,
        label: "Mitra industri",
      }),
    ];
  }, [schoolInfo?.stats]);

  const [displayCounts, setDisplayCounts] = useState<number[]>(() =>
    baseStats.map((s) => s.target)
  );

  // Reduced-motion detection & visibility listener
  useEffect(() => {
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    setPrefersReducedMotion(motionQuery.matches);

    const onMotionChange = (e: MediaQueryListEvent) => {
      setPrefersReducedMotion(e.matches);
    };
    const onVisibilityChange = () => {
      setTabVisible(!document.hidden);
    };

    motionQuery.addEventListener("change", onMotionChange);
    document.addEventListener("visibilitychange", onVisibilityChange);

    // Lazy-enable ambient video loop after initial paint unless reduced motion
    let timer: number | undefined;
    if (!motionQuery.matches) {
      timer = window.setTimeout(() => setShouldMountVideo(true), 700);
    }

    return () => {
      if (timer) window.clearTimeout(timer);
      motionQuery.removeEventListener("change", onMotionChange);
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, []);

  // Pause off-screen ambient video cleanly via IntersectionObserver
  useEffect(() => {
    const node = mediaWrapperRef.current;
    if (!node || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      ([entry]) => setMediaInView(entry.isIntersecting),
      { threshold: 0.08 }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const vid = videoRef.current;
    if (!vid) return;
    vid.muted = true;
    vid.defaultMuted = true;
    if (shouldMountVideo && mediaInView && tabVisible && !prefersReducedMotion) {
      vid.play().catch(() => {});
    } else {
      vid.pause();
    }
  }, [shouldMountVideo, mediaInView, tabVisible, prefersReducedMotion]);

  // Fallback smooth scroll-driven scale for browsers without CSS animation-timeline: view()
  useEffect(() => {
    const el = mediaWrapperRef.current;
    if (!el || prefersReducedMotion) {
      if (el) el.style.transform = "scale(1)";
      return;
    }

    const supportsViewTimeline =
      typeof CSS !== "undefined" &&
      typeof CSS.supports === "function" &&
      CSS.supports("animation-timeline", "view()");

    if (supportsViewTimeline) {
      el.style.transform = "";
      return;
    }

    let rafId: number | null = null;
    const updateScale = () => {
      rafId = null;
      if (!mediaWrapperRef.current) return;
      const rect = mediaWrapperRef.current.getBoundingClientRect();
      const vh = window.innerHeight || 800;
      const progress = Math.max(0, Math.min(1, (vh - rect.top) / (vh * 0.65)));
      const scale = 0.92 + progress * 0.08;
      mediaWrapperRef.current.style.transform = `scale(${scale.toFixed(4)})`;
    };

    const handleScroll = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(updateScale);
    };

    updateScale();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", handleScroll);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, [prefersReducedMotion]);

  // Count-up stats once on view (disabled under prefers-reduced-motion)
  useEffect(() => {
    if (prefersReducedMotion) {
      setDisplayCounts(baseStats.map((s) => s.target));
      setHasCounted(true);
      return;
    }
    if (hasCounted) {
      setDisplayCounts(baseStats.map((s) => s.target));
      return;
    }

    const node = statsRowRef.current;
    if (!node || typeof IntersectionObserver === "undefined") {
      setDisplayCounts(baseStats.map((s) => s.target));
      setHasCounted(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        setHasCounted(true);

        const duration = 650;
        const startTime = performance.now();
        const starts = baseStats.map((s) => (s.target === 1952 ? 1900 : 0));

        const step = (now: number) => {
          const elapsed = now - startTime;
          const t = Math.min(1, elapsed / duration);
          const eased = 1 - Math.pow(1 - t, 3);
          setDisplayCounts(
            baseStats.map((s, idx) =>
              Math.round(starts[idx] + (s.target - starts[idx]) * eased)
            )
          );
          if (t < 1) {
            window.requestAnimationFrame(step);
          }
        };

        window.requestAnimationFrame(step);
      },
      { threshold: 0.25 }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [baseStats, hasCounted, prefersReducedMotion]);

  const openVideoModal = useCallback((trigger?: HTMLButtonElement | null) => {
    lastTriggerRef.current = trigger || heroTriggerRef.current;
    setIsModalOpen(true);
  }, []);

  const closeVideoModal = useCallback(() => {
    setIsModalOpen(false);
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
          'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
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

  return (
    <section
      id="beranda"
      aria-labelledby="hero-heading"
      className="bg-[var(--bg)] text-[var(--text)] pt-[88px] sm:pt-36 lg:pt-40 pb-12 sm:pb-28 w-full max-w-full"
    >
      {/* 1. Centered Editorial Product Stack */}
      <div className="max-w-[1200px] mx-auto px-5 sm:px-6 text-center">
        <div className="inline-flex flex-col items-center gap-2 mb-3 sm:mb-5">
          <span className="text-[13px] sm:text-[15px] font-semibold text-[var(--brand-ink)] tracking-[-0.01em]">
            Pusat Keunggulan
          </span>
          <span
            aria-hidden="true"
            className="w-7 h-[1.5px] rounded-full bg-[var(--gold-500)]"
          />
        </div>

        <h1
          id="hero-heading"
          className="font-semibold text-[clamp(36px,9.2vw,44px)] sm:text-[clamp(44px,7vw,88px)] leading-[1.05] sm:leading-[1.04] tracking-[-0.03em] text-[var(--text)] max-w-[18ch] mx-auto"
        >
          SMK Negeri 3 Yogyakarta
        </h1>

        <p className="mt-3 sm:mt-5 text-[15px] sm:text-[21px] leading-[1.45] sm:leading-[1.47] text-[var(--text-secondary)] max-w-[34ch] sm:max-w-[60ch] mx-auto font-normal">
          Sekolah berbasis ketarunaan, kewirausahaan, teknologi &amp; budaya.
        </p>

        {/* Exactly Two Hero Actions */}
        <div className="mt-5 sm:mt-8 flex flex-wrap items-center justify-center gap-3 sm:gap-6">
          <Link
            href="/kabar?category=SPMB"
            className="inline-flex items-center justify-center min-h-[44px] px-5 sm:px-7 py-2.5 rounded-full bg-[var(--brand-600)] hover:bg-[var(--brand-700)] text-[var(--brand-on-fill)] text-[14px] sm:text-[15px] font-semibold transition-colors duration-200 active:scale-[0.98]"
          >
            Info SPMB 2026
          </Link>

          <button
            ref={heroTriggerRef}
            type="button"
            onClick={() => openVideoModal(heroTriggerRef.current)}
            className="group inline-flex items-center gap-2 min-h-[44px] px-2 text-[14px] sm:text-[15px] font-semibold text-[var(--brand-ink)] hover:text-[var(--brand-ink-hover)] transition-colors duration-200"
          >
            <Play className="w-4 h-4 fill-current shrink-0" strokeWidth={1.5} aria-hidden="true" />
            <span className="group-hover:underline underline-offset-4">
              Putar video profil
            </span>
          </button>
        </div>
      </div>

      {/* 2. Large Framed Media Card (Ambient Loop + Click-to-Load Modal Trigger) */}
      <div className="mt-7 sm:mt-16 w-[calc(100%-24px)] sm:w-[min(1200px,calc(100%-48px))] mx-auto">
        <div
          ref={mediaWrapperRef}
          className="hero-media-scroll relative w-full aspect-video rounded-[20px] sm:rounded-[32px] overflow-hidden bg-[var(--bg-alt)] shadow-[var(--shadow-card)] hairline-border"
        >
          {/* Poster Image First (Primary LCP Element, never lazy) */}
          <img
            src="/media/school/video-profil.webp"
            srcSet="/media/school/video-profil-480.webp 480w, /media/school/video-profil.webp 1080w"
            sizes="(max-width: 768px) 94vw, 1200px"
            alt="Praktik siswa dan suasana ketarunaan SMK Negeri 3 Yogyakarta"
            width={1200}
            height={675}
            fetchPriority="high"
            decoding="sync"
            className="w-full h-full object-cover"
          />

          {/* Ambient Muted Clip (Deferred + Paused Off-screen + Disabled under reduced motion; reveals after intro disclaimer frame) */}
          {shouldMountVideo && !prefersReducedMotion && (
            <video
              ref={videoRef}
              src="/media/school/hero-bg.mp4"
              poster="/media/school/video-profil.webp"
              autoPlay
              loop
              muted
              playsInline
              preload="metadata"
              aria-hidden="true"
              onTimeUpdate={(e) => {
                if (!videoReady && e.currentTarget.currentTime >= 2.2) {
                  setVideoReady(true);
                }
              }}
              className={`absolute inset-0 w-full h-full object-cover pointer-events-none transition-opacity duration-500 ${
                videoReady ? "opacity-100" : "opacity-0"
              }`}
            />
          )}

          {/* Subtle bottom gradient <= 28% strictly for bottom-left glass pill legibility */}
          <div
            aria-hidden="true"
            className="absolute inset-x-0 bottom-0 h-24 sm:h-32 bg-gradient-to-t from-black/[0.28] to-transparent pointer-events-none"
          />

          {/* Bottom-Left Floating Liquid Glass Play Pill */}
          <button
            type="button"
            onClick={(e) => openVideoModal(e.currentTarget)}
            className="absolute bottom-3 left-3 sm:bottom-6 sm:left-6 liquid-glass inline-flex items-center gap-2 sm:gap-2.5 min-h-[44px] pl-2 pr-4 sm:pl-2.5 sm:pr-5 py-1.5 rounded-full text-[13px] sm:text-[14px] font-semibold text-[var(--text)] shadow-[var(--shadow-sm)] hover:scale-[1.02] active:scale-[0.98] transition-transform duration-200"
          >
            <span className="w-7 h-7 rounded-full bg-[var(--brand-600)] text-white flex items-center justify-center shrink-0">
              <Play className="w-3.5 h-3.5 fill-current ml-0.5" strokeWidth={1.5} aria-hidden="true" />
            </span>
            <span>Putar video profil</span>
          </button>
        </div>
      </div>

      {/* 3. Editorial Stats Row (4 Columns, Hairlines, Tabular Numerals) */}
      <div
        ref={statsRowRef}
        className="w-[calc(100%-32px)] sm:w-[min(1200px,calc(100%-48px))] mx-auto mt-7 sm:mt-16 pt-6 sm:pt-10 border-t-[0.5px] border-[var(--hairline)]"
      >
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-y-4 sm:gap-y-8">
          {baseStats.map((stat, idx) => (
            <div
              key={stat.label}
              className={`px-3 sm:px-6 ${
                idx === 0 || idx === 2 ? "pl-0 sm:pl-0 lg:pl-6" : ""
              } ${
                idx === 0 ? "lg:pl-0" : ""
              } ${
                idx < 2 ? "pb-4 border-b-[0.5px] border-[var(--hairline)] lg:pb-0 lg:border-b-0" : ""
              } ${
                idx % 2 === 1 ? "border-l-[0.5px] border-[var(--hairline)]" : ""
              } ${
                idx > 0 ? "lg:border-l-[0.5px] lg:border-[var(--hairline)]" : ""
              }`}
            >
              <div className="font-semibold text-[30px] sm:text-[clamp(36px,4.5vw,56px)] leading-[1.06] tracking-[-0.025em] text-[var(--text)] tabular-nums whitespace-nowrap">
                {formatStat(displayCounts[idx] ?? stat.target, stat)}
              </div>
              <p className="mt-1 sm:mt-1.5 text-[13px] sm:text-[15px] text-[var(--text-secondary)] whitespace-nowrap">
                {stat.label}
              </p>
            </div>
          ))}
        </div>

        {/* Quiet Single-Line Partner Attribution */}
        <div className="mt-5 sm:mt-8 pt-3.5 sm:pt-4 px-2 sm:px-0 border-t-[0.5px] border-[var(--hairline)] flex flex-col sm:flex-row sm:items-center justify-between gap-1 sm:gap-2 text-[12px] sm:text-[13px] text-[var(--text-secondary)] text-center sm:text-left">
          <span>Jejaring Kemitraan DUDIKA</span>
          <span className="max-w-[28ch] mx-auto sm:mx-0 sm:max-w-none leading-[1.45]">
            <span className="whitespace-nowrap">MODENA Technical School</span>{" "}
            &middot;{" "}
            <span className="whitespace-nowrap">Penyaluran Teknisi Jepang</span>{" "}
            &middot;{" "}
            <span className="whitespace-nowrap">LSP P1 BNSP</span>
          </span>
        </div>
      </div>

      {/* 4. Accessible Video Modal Sheet (Lazy YouTube-NoCookie Embed) */}
      {isModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6"
          onClick={closeVideoModal}
        >
          <div
            ref={modalRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="hero-video-title"
            className="w-full max-w-5xl bg-[var(--surface)] text-[var(--text)] rounded-[24px] overflow-hidden shadow-[var(--shadow-float)] hairline-border animate-fadeIn"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 border-b-[0.5px] border-[var(--hairline)] flex items-center justify-between gap-4">
              <div className="min-w-0">
                <span className="text-[12px] font-semibold text-[var(--brand-ink)] block">
                  Profil Sekolah
                </span>
                <h2
                  id="hero-video-title"
                  className="font-semibold text-[16px] sm:text-[18px] text-[var(--text)] truncate"
                >
                  Profil Resmi SMK Negeri 3 Yogyakarta
                </h2>
              </div>
              <button
                ref={modalCloseRef}
                type="button"
                onClick={closeVideoModal}
                className="w-11 h-11 rounded-full hover:bg-[var(--surface-secondary)] text-[var(--text-secondary)] hover:text-[var(--text)] flex items-center justify-center transition-colors shrink-0"
                aria-label="Tutup pemutar video"
              >
                <X className="w-5 h-5" strokeWidth={1.5} aria-hidden="true" />
              </button>
            </div>

            <div className="aspect-video w-full bg-black">
              <iframe
                src={`https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&playsinline=1&rel=0`}
                title="Profil Resmi SMK Negeri 3 Yogyakarta"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                referrerPolicy="strict-origin-when-cross-origin"
                allowFullScreen
                className="w-full h-full border-0"
              />
            </div>

            <div className="px-5 py-3.5 border-t-[0.5px] border-[var(--hairline)] flex flex-wrap items-center justify-between gap-3 text-[13px] text-[var(--text-secondary)]">
              <span>Pusat Keunggulan Ketarunaan &amp; Teknologi D.I. Yogyakarta</span>
              <a
                href={`https://www.youtube.com/watch?v=${videoId}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 font-semibold text-[var(--brand-ink)] hover:underline underline-offset-4 min-h-[36px]"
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
