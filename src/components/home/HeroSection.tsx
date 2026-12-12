"use client";

import React, { useState, useEffect, useRef, useCallback, useMemo } from "react";
import Link from "next/link";
import { Play, X, ExternalLink } from "lucide-react";
import { useCMS } from "@/lib/store";
import Eyebrow from "@/components/ui/Eyebrow";
import FactList, { FactItem } from "@/components/ui/FactList";

export interface HeroSectionProps {
  surface?: "light" | "dark";
  headingId?: string;
}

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

export default function HeroSection({
  surface = "light",
  headingId = "hero-heading",
}: HeroSectionProps) {
  const { activeVideoId, schoolInfo, majors } = useCMS();
  const videoId = activeVideoId || "tJhzVg7Nq4g";

  const [isModalOpen, setIsModalOpen] = useState(false);

  const modalRef = useRef<HTMLDivElement>(null);
  const modalCloseRef = useRef<HTMLButtonElement>(null);
  const heroTriggerRef = useRef<HTMLButtonElement>(null);
  const lastTriggerRef = useRef<HTMLButtonElement | null>(null);

  const isDark = surface === "dark";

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

  return (
    <section
      id={isDark ? undefined : "beranda"}
      data-hero-mode="typographic"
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

      {/* 2. Mode TYPOGRAPHIC Stats Row (Reused <FactList size="lg">, full row visible above fold) */}
      <div
        data-hero-stats
        className="w-[min(1200px,calc(100%-48px))] mx-auto mt-10 sm:mt-11"
      >
        <FactList
          items={heroFacts}
          surface={surface}
          size="lg"
          reveal={false}
        />

        {/* 3. Calm Centered DUDIKA Partner Line */}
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
            className="w-full max-w-5xl bg-[var(--surface)] text-[var(--text)] rounded-[28px] overflow-hidden shadow-[var(--shadow-float)] hairline-border animate-fadeIn"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 border-b-[0.5px] border-[var(--hairline)] flex items-center justify-between gap-4">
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
                className="w-11 h-11 rounded-full hover:bg-[var(--surface-secondary)] text-[var(--text-2)] hover:text-[var(--text)] flex items-center justify-center transition-colors shrink-0"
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

            <div className="px-5 py-3.5 border-t-[0.5px] border-[var(--hairline)] flex flex-wrap items-center justify-between gap-3 text-[13px] text-[var(--text-2)]">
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
