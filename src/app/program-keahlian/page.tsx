"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ChevronRight,
  User,
  Calendar,
  ArrowRight,
  LayoutGrid,
  List,
} from "lucide-react";
import { MAJORS_DATA } from "@/lib/data-initial";
import { useCMS } from "@/lib/store";
import ProgramPhotoCard from "@/components/ui/ProgramPhotoCard";

export default function ProgramKeahlianPage() {
  const { majors } = useCMS();
  const [viewMode, setViewMode] = useState<"list" | "grid">("list");

  const majorList = majors && majors.length > 0 ? majors : MAJORS_DATA;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 py-10 sm:py-16">
      <div className="max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 mb-8 reveal-down">
          <Link href="/" className="hover:text-skagata-700 dark:hover:text-emerald-400 transition">
            Beranda
          </Link>
          <ChevronRight className="w-3 h-3" />
          <span className="font-semibold text-slate-800 dark:text-white">
            Program Keahlian
          </span>
        </nav>

        {/* Page Header */}
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-12 border border-slate-200 dark:border-slate-800 shadow-sm mb-10 text-center max-w-4xl mx-auto reveal-up">
          <span className="font-serif text-skagata-700 dark:text-emerald-400 text-2xl sm:text-3xl block mb-2 font-medium">
            ꦥꦿꦺꦴꦒꦿꦩ꧀ꦏꦺꦪꦃꦭꦶꦪꦤ꧀
          </span>
          <h1 className="font-display font-black text-2xl sm:text-4xl lg:text-5xl text-slate-900 dark:text-white tracking-tight">
            Program Keahlian
          </h1>
          <p className="text-slate-600 dark:text-slate-300 text-sm sm:text-base mt-3 max-w-2xl mx-auto leading-relaxed font-light">
            SMK Negeri 3 Yogyakarta menyelenggarakan 8 program keahlian vokasi unggulan dengan kurikulum link-and-match industri dunia (Jepang, Daikin, MODENA, Astra), berkarakter ketarunaan dan sertifikasi BNSP.
          </p>

          {/* View Mode Toggle */}
          <div className="mt-6 inline-flex items-center gap-1.5 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700">
            <button
              onClick={() => setViewMode("list")}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold transition ${
                viewMode === "list"
                  ? "bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-subtle"
                  : "text-slate-600 dark:text-slate-400 hover:text-slate-900"
              }`}
            >
              <List className="w-3.5 h-3.5" />
              <span>Format Arsip Web Asli</span>
            </button>
            <button
              onClick={() => setViewMode("grid")}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold transition ${
                viewMode === "grid"
                  ? "bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-subtle"
                  : "text-slate-600 dark:text-slate-400 hover:text-slate-900"
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span>Tampilan Grid Kartu</span>
            </button>
          </div>
        </div>

        {/* 1. AUTHENTIC POST-FEED LIST VIEW (Matching the official web dump) */}
        {viewMode === "list" && (
          <div className="max-w-4xl mx-auto space-y-6">
            {majorList.map((major, idx) => (
              <article
                key={major.id}
                style={{ animationDelay: `${idx * 60}ms` }}
                className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 p-6 sm:p-8 flex flex-col md:flex-row gap-6 items-start animate-fade-in-up"
              >
                {/* Clean Thumbnail Image (No Overlaid Badge) */}
                <div className="w-full md:w-64 aspect-[3/2] md:h-44 rounded-[20px] overflow-hidden bg-[var(--bg-alt)] shrink-0 group">
                  <img
                    src={major.coverImage}
                    alt={`Suasana praktik ${major.name}`}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500 ease-apple motion-reduce:transform-none"
                  />
                </div>

                {/* Content */}
                <div className="flex-1 flex flex-col justify-between h-full">
                  <div>
                    {/* Category Label */}
                    <div className="mb-2 flex items-center gap-2 text-[13px] font-semibold text-[var(--brand-ink)]">
                      <span>Program {major.code}</span>
                      <span className="text-[var(--text-secondary)] font-normal">·</span>
                      <span className="text-[var(--text-secondary)] font-normal">Program Keahlian</span>
                    </div>

                    {/* Major Title */}
                    <h2 className="font-display font-black text-xl sm:text-2xl text-slate-900 dark:text-white leading-tight hover:text-skagata-700 dark:hover:text-emerald-400 transition-colors">
                      <Link href={`/jurusan/${major.slug}`}>
                        {major.name}
                      </Link>
                    </h2>

                    {/* Author & Published Date (Matching authentic post metadata) */}
                    <div className="flex items-center gap-4 text-xs text-slate-400 dark:text-slate-400 mt-2 mb-3">
                      <span className="flex items-center gap-1.5 font-medium">
                        <User className="w-3.5 h-3.5 text-emerald-500" />
                        <span>SMK Negeri 3 Yogyakarta</span>
                      </span>
                      <span>•</span>
                      <span className="flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-slate-400" />
                        <span>16 Mei 2014</span>
                      </span>
                    </div>

                    {/* Excerpt */}
                    <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-3">
                      {major.description}
                    </p>
                  </div>

                  {/* Button: [Selengkapnya <Nama Jurusan>] */}
                  <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800">
                    <Link
                      href={`/jurusan/${major.slug}`}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-skagata-800 hover:bg-skagata-900 dark:bg-emerald-600 dark:hover:bg-emerald-700 text-white text-xs font-bold transition shadow-sm group"
                    >
                      <span>Selengkapnya {major.name}</span>
                      <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}

        {/* 2. GRID CARD VIEW */}
        {viewMode === "grid" && (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {majorList.map((major, idx) => (
              <ProgramPhotoCard
                key={major.id}
                href={`/jurusan/${major.slug}`}
                src={major.coverImage}
                alt={`Suasana praktik ${major.name}`}
                eyebrow={`Program ${major.code}`}
                title={major.name}
                description={major.description}
                meta={major.tagline || "STM 2 Jetis · Sejak 1952"}
                showArrow
                style={{ animationDelay: `${idx * 60}ms` }}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
