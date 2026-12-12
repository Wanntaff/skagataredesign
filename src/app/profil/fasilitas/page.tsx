"use client";

import React from "react";
import Link from "next/link";
import { ChevronRight, CheckCircle } from "lucide-react";
import { useCMS } from "@/lib/store";
import Eyebrow from "@/components/ui/Eyebrow";
import Tag from "@/components/ui/Tag";

export default function FasilitasPage() {
  const { facilities } = useCMS();

  return (
    <div className="bg-slate-50 dark:bg-slate-950 py-12 lg:py-16 transition-colors duration-300">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 mb-8 reveal-down">
          <Link href="/" className="hover:text-skagata-700 dark:hover:text-emerald-400 transition-colors">
            Beranda
          </Link>
          <ChevronRight className="w-3 h-3" />
          <span>Profil</span>
          <ChevronRight className="w-3 h-3" />
          <span className="font-semibold text-slate-800 dark:text-slate-200">
            Fasilitas Bengkel & Sarana
          </span>
        </nav>

        {/* Header */}
        <div className="bg-[var(--surface)] rounded-[28px] p-6 sm:p-8 lg:p-10 border-[0.5px] border-[var(--hairline)] shadow-[var(--shadow-card)] mb-12 text-center max-w-3xl mx-auto reveal-up">
          <Eyebrow className="mb-3">
            Infrastruktur berstandar industri
          </Eyebrow>
          <h1 className="font-display font-semibold text-3xl sm:text-4xl text-[var(--text)] leading-tight tracking-[-0.02em]">
            Sarana & Prasarana Bengkel Kejuruan
          </h1>
          <p className="text-slate-600 dark:text-slate-300 text-sm sm:text-base mt-3 max-w-prose mx-auto leading-relaxed font-normal">
            Fasilitas bengkel dan laboratorium praktik berstandar DUDIKA untuk mendukung pembelajaran kejuruan di SMK Negeri 3 Yogyakarta.
          </p>
        </div>

        {/* Grid Fasilitas */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {facilities.map((fac, idx) => (
            <div
              key={fac.id || idx}
              className="bg-white dark:bg-slate-900 rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 shadow-card hover:shadow-elevated transition-all duration-300 flex flex-col justify-between group"
            >
              <div>
                <div className="relative aspect-[3/2] bg-[var(--bg-alt)] overflow-hidden">
                  <img
                    src={fac.image}
                    alt={fac.title}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500 ease-apple motion-reduce:transform-none"
                  />
                </div>

                <div className="p-6">
                  <span className="block text-[13px] font-semibold text-[var(--brand-ink)] mb-1.5">
                    {fac.category}
                  </span>
                  <h3 className="font-display font-semibold text-lg text-[var(--text)] leading-snug group-hover:text-[var(--brand-ink)] transition-colors">
                    {fac.title}
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-300 mt-2 leading-relaxed">
                    {fac.desc}
                  </p>

                  {fac.equipment && fac.equipment.length > 0 && (
                    <div className="mt-4 pt-3 border-t border-[var(--hairline)] flex flex-wrap gap-1.5">
                      {fac.equipment.map((eq, i) => (
                        <Tag key={i}>{eq}</Tag>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div className="p-6 pt-0">
                <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center gap-2 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                  <CheckCircle className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                  <span>Standar Sertifikasi DUDIKA</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
