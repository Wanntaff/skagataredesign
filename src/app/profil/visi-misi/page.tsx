"use client";

import React from "react";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { useCMS } from "@/lib/store";
import Eyebrow from "@/components/ui/Eyebrow";
import IndexList from "@/components/ui/IndexList";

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
          <h1 className="font-display font-semibold text-3xl sm:text-4xl text-[var(--brand-900)] leading-tight tracking-[-0.02em]">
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
              <Eyebrow surface="dark">
                Visi resmi sekolah
              </Eyebrow>

              <blockquote className="font-display font-semibold text-xl sm:text-2xl lg:text-3xl leading-relaxed text-[var(--text-dark)]">
                "{profile.vision}"
              </blockquote>

              <p className="text-xs sm:text-sm text-[var(--text-2-dark)] max-w-xl leading-relaxed font-normal">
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
        <div className="bg-[var(--surface)] rounded-[28px] p-6 sm:p-8 lg:p-10 border-[0.5px] border-[var(--hairline)] shadow-[var(--shadow-card)] mb-10">
          <div className="mb-6">
            <Eyebrow className="mb-2">
              Misi sekolah
            </Eyebrow>
            <h2 className="font-display font-semibold text-xl sm:text-2xl text-[var(--brand-900)]">
              Komitmen Strategis SMKN 3 Yogyakarta
            </h2>
          </div>

          <IndexList
            columns={1}
            density="compact"
            items={profile.missions.map((misi, index) => ({
              id: `misi-${index}`,
              title: misi,
            }))}
          />
        </div>

        {/* 7 Nilai Karakter Ketarunaan Grid */}
        <div className="bg-[var(--surface)] rounded-[28px] p-6 sm:p-8 lg:p-10 border-[0.5px] border-[var(--hairline)] shadow-[var(--shadow-card)]">
          <div className="text-center mb-8">
            <Eyebrow className="mb-2">
              Pondasi mental &amp; moral taruna
            </Eyebrow>
            <h3 className="font-display font-semibold text-2xl sm:text-3xl text-[var(--brand-900)]">
              7 Nilai Luhur Pendidikan Berkarakter Ketarunaan
            </h3>
            <p className="text-[14px] text-[var(--text-2)] mt-2 max-w-xl mx-auto leading-relaxed">
              Membentuk teknisi tangguh yang tidak hanya ahli rekayasa teknologi, tetapi juga berintegritas dan berbudi pekerti mulia.
            </p>
          </div>

          <IndexList
            columns={2}
            density="compact"
            items={profile.ketarunaanValues.map((val) => ({
              id: `ketarunaan-${val.number}`,
              title: val.title,
              detail: val.desc,
            }))}
          />
        </div>
      </div>
    </div>
  );
}
