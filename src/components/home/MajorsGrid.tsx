"use client";

import React, { useRef } from "react";
import Link from "next/link";
import { Compass, ChevronLeft, ChevronRight } from "lucide-react";
import { MAJORS_DATA } from "@/lib/data-initial";
import { useCMS } from "@/lib/store";

export default function MajorsGrid() {
  const { majors } = useCMS();
  const majorList = majors && majors.length > 0 ? majors : MAJORS_DATA;
  const carouselRef = useRef<HTMLDivElement>(null);

  const scrollCarousel = (direction: -1 | 1) => {
    carouselRef.current?.scrollBy({ left: direction * 290, behavior: "smooth" });
  };

  const resolvePhoto = (coverImage: string) => {
    // Replace text-heavy promo flyer thumbnail with real surveying photography
    if (coverImage.includes("tkp-info")) {
      return "/media/school/video-profil.webp";
    }
    return coverImage;
  };

  return (
    <section
      id="jurusan"
      aria-labelledby="majors-heading"
      className="bg-[var(--bg-alt)] py-[var(--section-py)] border-t-[0.5px] border-[var(--hairline)] w-full max-w-full"
    >
      <div className="max-w-[1200px] mx-auto px-5 sm:px-6 w-full">
        {/* Section Heading */}
        <div className="max-w-[64ch] mx-auto text-center mb-6 sm:mb-14 reveal-up">
          <span
            lang="jv"
            className="font-aksara text-[18px] sm:text-[22px] text-[var(--brand-ink)] block mb-1.5 sm:mb-2"
          >
            ꦥꦿꦺꦴꦒꦿꦩ꧀ꦏꦺꦪꦃꦭꦶꦪꦤ꧀
          </span>

          <h2
            id="majors-heading"
            className="font-semibold text-[clamp(28px,4.5vw,56px)] leading-[1.08] tracking-[-0.025em] text-[var(--text)]"
          >
            8 Konsentrasi Keahlian
          </h2>

          <p className="mt-2.5 sm:mt-4 text-[15px] sm:text-[17px] leading-[1.45] sm:leading-[1.47] text-[var(--text-secondary)]">
            Seluruh program terakreditasi dan tersertifikasi LSP-P1 BNSP dengan kurikulum selaras kebutuhan industri.
          </p>
        </div>

        {/* Mobile Swipe Hint + Controls (prevents 4,300px vertical card pileup on phones) */}
        <div className="sm:hidden flex items-center justify-between mb-3 reveal-up">
          <span className="text-[13px] font-medium text-[var(--text-secondary)]">
            Geser untuk melihat 8 jurusan
          </span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => scrollCarousel(-1)}
              aria-label="Jurusan sebelumnya"
              className="w-11 h-11 rounded-full liquid-glass shadow-[var(--shadow-sm)] text-[var(--text)] flex items-center justify-center active:scale-[0.96] transition-transform"
            >
              <ChevronLeft className="w-5 h-5" strokeWidth={1.5} aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => scrollCarousel(1)}
              aria-label="Jurusan berikutnya"
              className="w-11 h-11 rounded-full liquid-glass shadow-[var(--shadow-sm)] text-[var(--text)] flex items-center justify-center active:scale-[0.96] transition-transform"
            >
              <ChevronRight className="w-5 h-5" strokeWidth={1.5} aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* 8 Majors: Horizontal Snap Carousel on Mobile, Grid on Tablet/Desktop */}
        <div
          ref={carouselRef}
          className="flex sm:grid sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5 overflow-x-auto sm:overflow-visible snap-x snap-mandatory sm:snap-none hide-scrollbar scroll-smooth -mx-5 px-5 sm:mx-0 sm:px-0 py-1 sm:py-0"
        >
          {majorList.map((major, idx) => {
            const delayClass = `delay-${(idx % 4) + 1}`;
            return (
              <Link
                key={major.id}
                href={`/jurusan/${major.slug}`}
                className={`group w-[78vw] max-w-[296px] sm:w-auto shrink-0 snap-start rounded-[20px] sm:rounded-[24px] bg-[var(--surface)] dark:bg-[var(--surface-secondary)] hairline-border shadow-[var(--shadow-sm)] hover:shadow-[var(--shadow-card)] hover:-translate-y-1 overflow-hidden flex flex-col justify-between reveal-up reveal-card ${delayClass}`}
              >
                <div>
                  <div className="aspect-[16/10] w-full overflow-hidden bg-[var(--bg)]">
                    <img
                      src={resolvePhoto(major.coverImage)}
                      alt={`Kegiatan praktik ${major.name}`}
                      width={400}
                      height={250}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover transition-transform duration-500 ease-apple group-hover:scale-[1.03]"
                    />
                  </div>

                  <div className="p-4 sm:p-6">
                    <span
                      lang="jv"
                      className="font-aksara text-[13px] text-[var(--brand-ink)] block mb-1 sm:mb-1.5"
                    >
                      {major.aksara}
                    </span>
                    <h3 className="font-semibold text-[17px] sm:text-[18px] leading-[1.25] tracking-[-0.015em] text-[var(--text)] group-hover:text-[var(--brand-ink)] transition-colors">
                      {major.name}
                    </h3>
                    <p className="mt-1.5 sm:mt-2 text-[13px] sm:text-[14px] leading-[1.45] text-[var(--text-secondary)] line-clamp-2">
                      {major.description}
                    </p>
                  </div>
                </div>

                <div className="px-4 pb-4 sm:px-6 sm:pb-6 pt-3 border-t-[0.5px] border-[var(--hairline)] flex items-center justify-between text-[13px] text-[var(--text-secondary)]">
                  <span>Program {major.code}</span>
                  <span className="font-semibold text-[var(--text)] tabular-nums">
                    {major.totalStudents} Siswa
                  </span>
                </div>
              </Link>
            );
          })}
        </div>

        {/* Calm Quiz Callout Strip (Light Surface, Zero Dark Clutter) */}
        <div className="mt-6 sm:mt-10 rounded-[22px] sm:rounded-[28px] bg-[var(--surface)] dark:bg-[var(--surface-secondary)] hairline-border shadow-[var(--shadow-sm)] p-5 sm:p-10 flex flex-col md:flex-row md:items-center justify-between gap-4 sm:gap-6 reveal-scale delay-2">
          <div className="max-w-[60ch]">
            <span className="inline-flex items-center gap-2 text-[13px] sm:text-[14px] font-semibold text-[var(--brand-ink)] mb-1.5 sm:mb-2">
              <Compass className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />
              <span>Pemetaan Minat Jurusan</span>
            </span>
            <h3 className="font-semibold text-[20px] sm:text-[28px] leading-[1.2] tracking-[-0.02em] text-[var(--text)]">
              Belum yakin memilih satu dari delapan program?
            </h3>
            <p className="mt-1.5 sm:mt-2 text-[14px] sm:text-[15px] leading-[1.45] sm:leading-[1.47] text-[var(--text-secondary)]">
              Ikuti kuis singkat untuk melihat program keahlian yang paling cocok dengan minat dan tujuan karir Anda.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2.5 sm:gap-3 shrink-0">
            <Link
              href="/kuis-jurusan"
              className="inline-flex items-center justify-center text-center min-h-[46px] sm:min-h-[44px] px-3 sm:px-6 py-2.5 rounded-full bg-[var(--brand-600)] hover:bg-[var(--brand-700)] text-white text-[13px] sm:text-[14px] font-semibold transition-colors duration-200 active:scale-[0.98]"
            >
              Mulai Kuis Jurusan
            </Link>
            <Link
              href="/jurusan"
              className="inline-flex items-center justify-center text-center min-h-[46px] sm:min-h-[44px] px-3 sm:px-5 py-2.5 rounded-full hairline-border bg-[var(--bg)] dark:bg-[var(--bg-alt)] text-[var(--text)] hover:text-[var(--brand-ink)] text-[13px] sm:text-[14px] font-semibold transition-colors duration-200"
            >
              Lihat Komparasi
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
