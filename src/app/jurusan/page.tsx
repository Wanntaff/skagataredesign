"use client";

import React from "react";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { MAJORS_DATA } from "@/lib/data-initial";
import { useCMS } from "@/lib/store";
import ProgramPhotoCard from "@/components/ui/ProgramPhotoCard";

export default function JurusanIndexPage() {
  const { majors } = useCMS();
  const majorList = majors && majors.length > 0 ? majors : MAJORS_DATA;

  return (
    <div className="bg-slate-50 dark:bg-slate-950 py-12 lg:py-20 transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 mb-8 reveal-down">
          <Link href="/" className="hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors">
            Beranda
          </Link>
          <ChevronRight className="w-3 h-3" />
          <span className="font-semibold text-slate-800 dark:text-slate-200">8 Program Keahlian</span>
        </nav>

        {/* Title Header */}
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-10 lg:p-12 border border-slate-200 dark:border-slate-800 shadow-sm mb-12 text-center max-w-4xl mx-auto reveal-up">
          <span className="font-serif text-emerald-600 dark:text-emerald-400 text-2xl sm:text-3xl block mb-2 font-medium">
            ꦥꦿꦺꦴꦒꦿꦩ꧀ꦏꦺꦪꦃꦭꦶꦪꦤ꧀
          </span>
          <h1 className="font-display font-semibold text-2xl sm:text-4xl lg:text-5xl text-[var(--brand-900)] tracking-[-0.025em]">
            8 Konsentrasi Keahlian Industri 4.0
          </h1>
          <p className="text-slate-600 dark:text-slate-400 text-sm sm:text-base mt-3 max-w-2xl mx-auto leading-relaxed font-normal">
            Kurikulum berbasis industri terakreditasi A dan bersertifikat LSP-P1 BNSP, didukung Teaching Factory serta kemitraan industri global (Jepang & Modena).
          </p>
        </div>

        {/* Grid 8 Jurusan (Clean Unbadged Photography + Editorial Caption Below) */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {majorList.map((major) => (
            <ProgramPhotoCard
              key={major.id}
              href={`/jurusan/${major.slug}`}
              src={major.coverImage}
              alt={
                major.slug === "teknik-jaringan-komputer-telekomunikasi"
                  ? "Siswa Teknik Jaringan Komputer berdiskusi di depan laptop di laboratorium"
                  : `Siswa ${major.name} melakukan praktik kejuruan`
              }
              eyebrow={`Program ${major.code}`}
              title={major.name}
              description={major.description}
              meta={major.tagline || "STM 2 Jetis · Sejak 1952"}
              showArrow
            />
          ))}
        </div>
      </div>
    </div>
  );
}
