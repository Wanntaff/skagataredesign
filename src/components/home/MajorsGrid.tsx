"use client";

import React from "react";
import Link from "next/link";
import { Compass } from "lucide-react";
import { MAJORS_DATA } from "@/lib/data-initial";
import { useCMS } from "@/lib/store";

export default function MajorsGrid() {
  const { majors } = useCMS();
  const majorList = majors && majors.length > 0 ? majors : MAJORS_DATA;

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
        <div className="max-w-[64ch] mx-auto text-center mb-10 sm:mb-14 reveal-up">
          <span
            lang="jv"
            className="font-aksara text-[20px] sm:text-[22px] text-[var(--brand-ink)] block mb-2"
          >
            ꦥꦿꦺꦴꦒꦿꦩ꧀ꦏꦺꦪꦃꦭꦶꦪꦤ꧀
          </span>

          <h2
            id="majors-heading"
            className="font-semibold text-[clamp(32px,4.5vw,56px)] leading-[1.08] tracking-[-0.025em] text-[var(--text)]"
          >
            8 Konsentrasi Keahlian
          </h2>

          <p className="mt-4 text-[17px] leading-[1.47] text-[var(--text-secondary)]">
            Seluruh program terakreditasi dan tersertifikasi LSP-P1 BNSP dengan kurikulum selaras kebutuhan industri.
          </p>
        </div>

        {/* 8 Majors Grid */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5 w-full">
          {majorList.map((major, idx) => {
            const delayClass = `delay-${(idx % 4) + 1}`;
            return (
              <Link
                key={major.id}
                href={`/jurusan/${major.slug}`}
                className={`group rounded-[24px] bg-[var(--surface)] dark:bg-[var(--surface-secondary)] hairline-border shadow-[var(--shadow-sm)] hover:shadow-[var(--shadow-card)] hover:-translate-y-1 overflow-hidden flex flex-col justify-between reveal-up reveal-card ${delayClass}`}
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

                  <div className="p-6">
                    <span
                      lang="jv"
                      className="font-aksara text-[13px] text-[var(--brand-ink)] block mb-1.5"
                    >
                      {major.aksara}
                    </span>
                    <h3 className="font-semibold text-[18px] leading-[1.25] tracking-[-0.015em] text-[var(--text)] group-hover:text-[var(--brand-ink)] transition-colors">
                      {major.name}
                    </h3>
                    <p className="mt-2 text-[14px] leading-[1.47] text-[var(--text-secondary)] line-clamp-2">
                      {major.description}
                    </p>
                  </div>
                </div>

                <div className="px-6 pb-6 pt-3 border-t-[0.5px] border-[var(--hairline)] flex items-center justify-between text-[13px] text-[var(--text-secondary)]">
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
        <div className="mt-10 rounded-[28px] bg-[var(--surface)] dark:bg-[var(--surface-secondary)] hairline-border shadow-[var(--shadow-sm)] p-7 sm:p-10 flex flex-col md:flex-row md:items-center justify-between gap-6 reveal-scale delay-2">
          <div className="max-w-[60ch]">
            <span className="inline-flex items-center gap-2 text-[14px] font-semibold text-[var(--brand-ink)] mb-2">
              <Compass className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />
              <span>Pemetaan Minat Jurusan</span>
            </span>
            <h3 className="font-semibold text-[22px] sm:text-[28px] leading-[1.2] tracking-[-0.02em] text-[var(--text)]">
              Belum yakin memilih satu dari delapan program?
            </h3>
            <p className="mt-2 text-[15px] leading-[1.47] text-[var(--text-secondary)]">
              Ikuti kuis singkat untuk melihat program keahlian yang paling cocok dengan minat dan tujuan karir Anda.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link
              href="/kuis-jurusan"
              className="inline-flex items-center justify-center min-h-[44px] px-6 py-2.5 rounded-full bg-[var(--brand-600)] hover:bg-[var(--brand-700)] text-white text-[14px] font-semibold transition-colors duration-200 active:scale-[0.98]"
            >
              Mulai Kuis Jurusan
            </Link>
            <Link
              href="/jurusan"
              className="inline-flex items-center justify-center min-h-[44px] px-5 py-2.5 rounded-full hairline-border bg-[var(--bg)] dark:bg-[var(--bg-alt)] text-[var(--text)] hover:text-[var(--brand-ink)] text-[14px] font-semibold transition-colors duration-200"
            >
              Lihat Komparasi
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
