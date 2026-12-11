"use client";

import React from "react";
import Link from "next/link";
import { Compass, Target, Shield, Heart, ChevronRight, CheckCircle, Award } from "lucide-react";
import { useCMS } from "@/lib/store";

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
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 lg:p-10 border border-slate-200 dark:border-slate-800 shadow-card mb-10 text-center max-w-3xl mx-auto reveal-up">
          <span className="text-xs font-bold uppercase tracking-widest text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 px-3 py-1 rounded-full border border-emerald-200/50 dark:border-emerald-800/40 inline-block mb-3">
            Haluan Mutu Pendidikan
          </span>
          <h1 className="font-display font-black text-3xl sm:text-4xl text-slate-900 dark:text-white leading-tight">
            Visi, Misi & Falsafah SKAGATA
          </h1>
          <p className="text-slate-600 dark:text-slate-300 text-sm sm:text-base mt-3 max-w-2xl mx-auto leading-relaxed font-normal">
            Pedoman arah pengembangan sumber daya manusia vokasi SMKN 3 Yogyakarta menuju keunggulan teknis, karakter taruna, dan budaya luhur.
          </p>
        </div>

        {/* Visi Card */}
        <div className="bg-gradient-to-br from-slate-900 via-skagata-950 to-emerald-950 text-white rounded-3xl p-6 sm:p-8 lg:p-10 shadow-card mb-10 relative overflow-hidden border border-emerald-500/20">
          <div className="grid md:grid-cols-12 gap-8 items-center">
            <div className="md:col-span-8 space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center text-emerald-300 border border-white/20">
                  <Compass className="w-5 h-5" />
                </div>
                <span className="font-bold text-xs uppercase tracking-widest text-emerald-300">
                  Visi Resmi Sekolah
                </span>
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
              <span className="font-bold text-xs uppercase tracking-widest text-emerald-700 dark:text-emerald-400 block">
                Misi Sekolah
              </span>
              <h2 className="font-display font-bold text-xl sm:text-2xl text-slate-900 dark:text-white mt-0.5">
                Komitmen Strategis SMKN 3 Yogyakarta
              </h2>
            </div>
          </div>

          <div className="space-y-3">
            {profile.missions.map((misi, index) => (
              <div
                key={index}
                className="flex items-start gap-4 p-4 rounded-2xl hover:bg-slate-50 dark:hover:bg-slate-800/60 transition"
              >
                <div className="w-7 h-7 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 font-bold text-xs flex items-center justify-center flex-shrink-0 mt-0.5 border border-emerald-200 dark:border-emerald-800">
                  {index + 1}
                </div>
                <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed font-normal">
                  {misi}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* 7 Nilai Karakter Ketarunaan Grid */}
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 lg:p-10 border border-slate-200 dark:border-slate-800 shadow-card">
          <div className="text-center mb-8">
            <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-widest block mb-2">
              Pondasi Mental & Moral Taruna
            </span>
            <h3 className="font-display font-black text-2xl sm:text-3xl text-slate-900 dark:text-white">
              7 Nilai Luhur Pendidikan Berkarakter Ketarunaan
            </h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-2 max-w-xl mx-auto leading-relaxed">
              Membentuk teknisi tangguh yang tidak hanya ahli rekayasa teknologi, tetapi juga berintegritas dan berbudi pekerti mulia.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {profile.ketarunaanValues.map((val) => (
              <div
                key={val.number}
                className="bg-slate-50 dark:bg-slate-800/80 p-5 rounded-2xl border border-slate-200 dark:border-slate-700 hover:border-emerald-400 dark:hover:border-emerald-500 shadow-subtle hover:shadow-card transition duration-300"
              >
                <div className="flex items-center gap-2.5 mb-2.5">
                  <span className="w-7 h-7 rounded-lg bg-emerald-600 text-white font-mono font-bold flex items-center justify-center text-xs shadow-subtle">
                    {val.number}
                  </span>
                  <h4 className="font-display font-bold text-sm text-slate-900 dark:text-white">
                    {val.title}
                  </h4>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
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
