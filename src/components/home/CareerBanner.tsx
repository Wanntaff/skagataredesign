"use client";

import React from "react";
import Link from "next/link";
import { Building2, Globe, ShieldCheck } from "lucide-react";

export default function CareerBanner() {
  const highlights = [
    {
      title: "120+ Mitra Industri",
      desc: "Kerja sama DUDIKA dan penyaluran kerja lulusan secara berkala.",
      Icon: Building2,
    },
    {
      title: "Program Magang Jepang",
      desc: "Jalur penempatan teknisi konstruksi dan manufaktur di Tokyo & Osaka.",
      Icon: Globe,
    },
    {
      title: "Sertifikasi LSP-P1 BNSP",
      desc: "Uji kompetensi keahlian standar nasional yang diakui industri.",
      Icon: ShieldCheck,
    },
  ];

  return (
    <section
      id="karir"
      aria-labelledby="career-heading"
      className="bg-[var(--surface)] dark:bg-[var(--bg-alt)] py-[var(--section-py)] border-t-[0.5px] border-[var(--hairline)] w-full max-w-full"
    >
      <div className="max-w-[1200px] mx-auto px-5 sm:px-6 w-full">
        <div className="rounded-[28px] sm:rounded-[32px] bg-[var(--bg-alt)] dark:bg-[var(--surface-secondary)] hairline-border p-7 sm:p-12 grid lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Left: Mission & Actions */}
          <div className="lg:col-span-7 reveal-left delay-1">
            <span className="text-[14px] sm:text-[15px] font-semibold text-[var(--brand-ink)] block mb-2">
              Bursa Kerja Khusus (BKK Skagata)
            </span>
            <h2
              id="career-heading"
              className="font-semibold text-[clamp(32px,4.2vw,48px)] leading-[1.08] tracking-[-0.025em] text-[var(--text)]"
            >
              Penyaluran Kerja &amp; Magang Alumni
            </h2>
            <p className="mt-4 text-[17px] leading-[1.47] text-[var(--text-secondary)] max-w-[60ch]">
              Menghubungkan lulusan SMK Negeri 3 Yogyakarta dengan lowongan kerja industri nasional, program magang ke Jepang, dan sertifikasi BNSP.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                href="/karir"
                className="inline-flex items-center justify-center min-h-[44px] px-6 py-2.5 rounded-full bg-[var(--brand-600)] hover:bg-[var(--brand-700)] text-white text-[14px] font-semibold transition-colors duration-200 active:scale-[0.98]"
              >
                Telusuri Lowongan Kerja
              </Link>
              <a
                href="https://smkn3yk.sch.id/telusuri/lowongan"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center min-h-[44px] px-6 py-2.5 rounded-full hairline-border bg-[var(--surface)] dark:bg-[var(--bg-alt)] text-[var(--text)] hover:text-[var(--brand-ink)] text-[14px] font-semibold transition-colors duration-200"
              >
                Portal BKK Kemnaker
              </a>
            </div>
          </div>

          {/* Right: 3 Structured Highlights */}
          <div className="lg:col-span-5 space-y-3 border-t-[0.5px] lg:border-t-0 lg:border-l-[0.5px] border-[var(--hairline)] pt-6 lg:pt-0 lg:pl-8">
            {highlights.map((item, idx) => {
              const Icon = item.Icon;
              return (
                <div
                  key={item.title}
                  className={`p-4 rounded-[20px] bg-[var(--surface)] dark:bg-[var(--bg-alt)] hairline-border flex items-start gap-3.5 reveal-right delay-${idx + 1}`}
                >
                  <span className="w-10 h-10 rounded-[12px] bg-[var(--brand-50)] text-[var(--brand-ink)] flex items-center justify-center shrink-0">
                    <Icon className="w-5 h-5" strokeWidth={1.5} aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <h3 className="font-semibold text-[16px] text-[var(--text)] leading-snug">
                      {item.title}
                    </h3>
                    <p className="mt-1 text-[13px] leading-[1.45] text-[var(--text-secondary)]">
                      {item.desc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
