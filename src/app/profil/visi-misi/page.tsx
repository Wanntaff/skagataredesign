"use client";

import React from "react";
import Link from "next/link";
import { Compass, Target, ChevronRight } from "lucide-react";
import { useCMS } from "@/lib/store";
import Eyebrow from "@/components/ui/Eyebrow";

export default function VisiMisiPage() {
  const { profile } = useCMS();

  return (
    <div className="bg-slate-50 dark:bg-slate-950 py-12 lg:py-16 transition-colors duration-300">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 mb-8 reveal-down">
          <Link href="/" className="hover:text-skagata-700 dark:hover:text-emerald-400 transition-colors">
            Beranda
          </Link>
          <ChevronRight className="w-3 h-3" />
          <span>Profil</span>
          <ChevronRight className="w-3 h-3" />
          <span className="font-semibold text-slate-800 dark:text-slate-200">
            Visi & Misi
          </span>
        </nav>

        {/* Title Header */}
        <div className="bg-[var(--surface)] rounded-[28px] p-6 sm:p-8 lg:p-10 border-[0.5px] border-[var(--hairline)] shadow-[var(--shadow-card)] mb-10 text-center max-w-3xl mx-auto reveal-up">
          <Eyebrow className="mb-3">
            Haluan mutu pendidikan
          </Eyebrow>
          <h1 className="font-display font-semibold text-3xl sm:text-4xl text-[var(--text)] leading-tight tracking-[-0.02em]">
            Visi, Misi & Falsafah SKAGATA
          </h1>
          <p className="text-slate-600 dark:text-slate-300 text-sm sm:text-base mt-3 max-w-2xl mx-auto leading-relaxed font-normal">
            Pedoman arah pengembangan sumber daya manusia vokasi SMKN 3 Yogyakarta menuju keunggulan teknis, karakter taruna, dan budaya luhur.
          </p>
        </div>

        {/* Visi Card */}
        <div className="bg-[var(--surface-dark)] text-[var(--text-dark)] rounded-[28px] p-6 sm:p-8 lg:p-10 shadow-[var(--shadow-card)] mb-10 border-[0.5px] border-[var(--hairline-dark)]">
          <div className="grid md:grid-cols-12 gap-8 items-center">
            <div className="md:col-span-8 space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[var(--tag-dark-bg)] flex items-center justify-center text-[var(--brand-400-dark)]">
                  <Compass className="w-5 h-5" strokeWidth={1.5} />
                </div>
                <Eyebrow surface="dark" as="span" className="mb-0">
                  Visi resmi sekolah
                </Eyebrow>
              </div>

              <blockquote className="font-display font-extrabold text-xl sm:text-2xl lg:text-3xl leading-relaxed text-emerald-50">
                "{profile.vision}"
              </blockquote>

              <p className="text-xs sm:text-sm text-slate-300 max-w-xl leading-relaxed font-normal">
                Diterapkan melalui pembinaan disiplin ketarunaan serta nilai budaya dan budi pekerti Yogyakarta.
              </p>
            </div>

            <div className="md:col-span-4">
              <div className="rounded-2xl overflow-hidden shadow-card border border-white/15 aspect-[4/3] bg-slate-950/80 group flex items-center justify-center p-6">
                <img
                  src="/media/school/logo.webp"
                  alt="Lambang Kehormatan SMK Negeri 3 Yogyakarta"
                  className="w-full h-full object-contain filter drop-shadow-[0_4px_16px_rgba(0,0,0,0.8)] group-hover:scale-105 transition-transform duration-500"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Misi Card */}
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 lg:p-10 border border-slate-200 dark:border-slate-800 shadow-card mb-10">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-xl bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-400 flex items-center justify-center border border-emerald-200 dark:border-emerald-800">
              <Target className="w-5 h-5" />
            </div>
            <div>
              <Eyebrow className="mb-1">
                Misi sekolah
              </Eyebrow>
              <h2 className="font-display font-semibold text-xl sm:text-2xl text-[var(--text)]">
                Komitmen Strategis SMKN 3 Yogyakarta
              </h2>
            </div>
          </div>

          <div className="divide-y-[0.5px] divide-[var(--hairline)] border-t-[0.5px] border-[var(--hairline)]">
            {profile.missions.map((misi, index) => (
              <div
                key={index}
                className="flex items-baseline gap-4 py-4"
              >
                <span className="text-[15px] font-semibold text-[var(--brand-700)] tabular-nums w-6 shrink-0">
                  {index + 1}.
                </span>
                <p className="text-[15px] text-[var(--text)] leading-relaxed font-normal">
                  {misi}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* 7 Nilai Karakter Ketarunaan Grid */}
        <div className="bg-[var(--surface)] rounded-[28px] p-6 sm:p-8 lg:p-10 border-[0.5px] border-[var(--hairline)] shadow-[var(--shadow-card)]">
          <div className="text-center mb-8">
            <Eyebrow className="mb-2">
              Pondasi mental &amp; moral taruna
            </Eyebrow>
            <h3 className="font-display font-semibold text-2xl sm:text-3xl text-[var(--text)]">
              7 Nilai Luhur Pendidikan Berkarakter Ketarunaan
            </h3>
            <p className="text-[14px] text-[var(--text-2)] mt-2 max-w-xl mx-auto leading-relaxed">
              Membentuk teknisi tangguh yang tidak hanya ahli rekayasa teknologi, tetapi juga berintegritas dan berbudi pekerti mulia.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {profile.ketarunaanValues.map((val) => (
              <div
                key={val.number}
                className="bg-[var(--bg)] p-5 rounded-2xl border-[0.5px] border-[var(--hairline)]"
              >
                <div className="flex items-baseline gap-2.5 mb-2">
                  <span className="text-[15px] font-semibold text-[var(--brand-700)] tabular-nums shrink-0">
                    {val.number}.
                  </span>
                  <h4 className="font-display font-semibold text-[16px] text-[var(--text)]">
                    {val.title}
                  </h4>
                </div>
                <p className="text-[14px] text-[var(--text-2)] leading-relaxed">
                  {val.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
