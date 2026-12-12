"use client";

import React from "react";
import Link from "next/link";
import { Calendar, ChevronRight } from "lucide-react";
import { useCMS } from "@/lib/store";
import ProgramPhotoCard from "@/components/ui/ProgramPhotoCard";
import Eyebrow from "@/components/ui/Eyebrow";
import Tag from "@/components/ui/Tag";

export default function SejarahPage() {
  const { timeline, archivePhotos, profile } = useCMS();
  const hero = profile?.historyHero || {
    badge: "Rekam Jejak Kejuruan Sejak 1952",
    title: "Perjalanan Sejarah SMK Negeri 3 Yogyakarta (STM 2 Jetis)",
    subtitle:
      "Menelusuri lebih dari tujuh dekade dedikasi tanpa henti dalam mencetak ratusan ribu teknisi handal, insinyur, akademisi, dan pemimpin industri yang mewarnai pembangunan infrastruktur dan manufaktur Indonesia.",
    image:
      "https://smkn3jogja.sch.id/wp-content/uploads/2026/08/WhatsApp-Image-2026-08-20-at-21.07.59-1-260x195.jpeg",
    imageTag: "Arsip Tradisi Skagata",
    imageCaption: "Semarak Perayaan 61 Tahun Festa Mangajapa",
  };

  return (
    <div className="bg-slate-50 dark:bg-slate-950 py-12 lg:py-20 transition-colors duration-300">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 mb-8 reveal-down">
          <Link href="/" className="hover:text-skagata-700 dark:hover:text-emerald-400">
            Beranda
          </Link>
          <ChevronRight className="w-3 h-3" />
          <Link href="/profil" className="hover:text-skagata-700 dark:hover:text-emerald-400">
            Profil
          </Link>
          <ChevronRight className="w-3 h-3" />
          <span className="font-semibold text-slate-800 dark:text-slate-200">
            Sejarah STM 2 Jetis
          </span>
        </nav>

        {/* Title Header with Heritage Banner */}
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 lg:p-10 border border-slate-200 dark:border-slate-800 shadow-card mb-12 reveal-up overflow-hidden">
          <div className="grid md:grid-cols-12 gap-8 items-center">
            <div className="md:col-span-7 space-y-4">
              <Eyebrow className="mb-1">
                {hero.badge}
              </Eyebrow>
              <h1 className="font-display font-semibold text-3xl sm:text-4xl text-[var(--text)] leading-tight tracking-[-0.02em]">
                {hero.title}
              </h1>
              <p className="text-[var(--text-2)] text-[15px] sm:text-[17px] leading-relaxed font-normal max-w-[60ch]">
                {hero.subtitle}
              </p>
              <dl className="pt-4 mt-2 border-t-[0.5px] border-[var(--hairline)] grid grid-cols-2 gap-4">
                <div>
                  <dt className="text-[13px] text-[var(--text-2)]">Lokasi kampus</dt>
                  <dd className="text-[15px] font-semibold text-[var(--text)] mt-0.5">
                    Jl. R.W. Monginsidi No. 2, Jetis
                  </dd>
                </div>
                <div>
                  <dt className="text-[13px] text-[var(--text-2)]">Berdiri sejak</dt>
                  <dd className="text-[15px] font-semibold text-[var(--text)] tabular-nums mt-0.5">
                    1952
                  </dd>
                </div>
              </dl>
            </div>

            <div className="md:col-span-5">
              <ProgramPhotoCard
                src={hero.image}
                alt={hero.imageCaption || hero.title}
                eyebrow={hero.imageTag || "Arsip tradisi Skagata"}
                title={hero.imageCaption || "SMK Negeri 3 Yogyakarta (STM 2 Jetis)"}
                meta="STM 2 Jetis · Sejak 1952"
                priority
                reveal={false}
              />
            </div>
          </div>
        </div>

        {/* Dynamic Vintage Archive Gallery Section */}
        {archivePhotos.length > 0 && (
          <div className="mb-14 space-y-4">
            <div className="flex items-end justify-between gap-4">
              <div>
                <Eyebrow className="mb-1">
                  Galeri foto arsip &amp; sejarah
                </Eyebrow>
                <h2 className="font-display font-semibold text-2xl sm:text-3xl text-[var(--text)]">
                  Foto & Arsip Sejarah STM 2 Jetis
                </h2>
              </div>
              <span className="text-[14px] font-medium text-[var(--text-2)] tabular-nums shrink-0">
                {archivePhotos.length} arsip terpilih
              </span>
            </div>

            <div className="grid sm:grid-cols-2 gap-6">
              {archivePhotos.map((photo) => (
                <ProgramPhotoCard
                  key={photo.id}
                  variant="archive"
                  src={photo.image}
                  alt={photo.title}
                  eyebrow={photo.tag || "Dokumentasi arsip"}
                  title={photo.title}
                  description={photo.caption}
                  year={photo.year}
                  credit="Dokumentasi Skagata"
                  reveal={false}
                />
              ))}
            </div>
          </div>
        )}

        {/* Interactive Milestones Timeline */}
        <div className="mb-6">
          <Eyebrow className="mb-1">
            Garis waktu perjalanan
          </Eyebrow>
          <h2 className="font-display font-semibold text-xl sm:text-2xl text-[var(--text)]">
            Tonggak Perkembangan Sejak Era 1952
          </h2>
        </div>

        <div className="relative border-l-2 border-emerald-500/40 ml-4 sm:ml-8 pl-6 sm:pl-10 space-y-10">
          {timeline.map((item, idx) => (
            <div
              key={item.id || idx}
              className={`relative timeline-item interactive-card bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-xl transition-all ${
                idx % 2 === 0 ? "reveal-left" : "reveal-right"
              }`}
            >
              {/* Timeline Indicator Dot */}
              <div className="absolute -left-[35px] sm:-left-[51px] top-6 w-5 h-5 rounded-full bg-skagata-700 border-4 border-white dark:border-slate-900 shadow-md flex items-center justify-center">
                <div className="w-1.5 h-1.5 rounded-full bg-emerald-300" />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-3 mb-4">
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                  <span className="font-display font-extrabold text-lg sm:text-xl text-skagata-800 dark:text-emerald-400">
                    {item.year}
                  </span>
                </div>
                <Tag>{item.badge}</Tag>
              </div>

              <h2 className="font-display font-bold text-base sm:text-lg text-slate-900 dark:text-white">
                {item.title}
              </h2>

              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-2.5 leading-relaxed font-light">
                {item.description}
              </p>

              {item.image && (
                <div className="mt-4 rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 max-h-64">
                  <img src={item.image} alt={item.title} className="w-full h-full object-cover" />
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
