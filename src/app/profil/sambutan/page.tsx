"use client";

import React from "react";
import Link from "next/link";
import { Quote, ShieldCheck, ChevronRight } from "lucide-react";
import { useCMS } from "@/lib/store";
import Eyebrow from "@/components/ui/Eyebrow";

export default function SambutanPage() {
  const { profile, schoolInfo } = useCMS();
  const greeting = profile.headmasterGreeting;
  const headmasterName = schoolInfo?.headmaster || "Widada, S.Pd., M.Pd.";
  const speechParagraphs =
    greeting.content && greeting.content.length > 0
      ? greeting.content
      : [
          "Era revolusi Industri 4.0 menuju ke 5.0 dengan ditandainya kemajuan ilmu pengetahuan dan teknologi digital yang pesat serta perubahannya dalam hitungan detik akan berimbas pada aspek kehidupan masyarakat, karenanya harus ada upaya sungguh-sungguh untuk mengantisipasinya dan mengikutinya.",
          "Dunia pendidikan mempunyai tanggung jawab yang besar untuk menyiapkan sumber daya manusia yang mumpuni, kompetitif dan unggul sehingga mampu hidup dengan perubahan yang ada tetap menjaga nilai-nilai kearifan budaya lokal.",
          "Pendidikan investasi masa depan, sekolah sebagai sarana untuk mengembangkan minat, bakat dan potensi serta membekali karakter, pengetahuan dan keterampilan untuk menyongsong permasalahan kekinian. Mari kita Kerja keras, kerja cerdas, kerja tuntas, kerja berkualitas dan kerja ikhlas untuk mensukseskan masa depan peserta didik.",
        ];

  return (
    <div className="bg-slate-50 dark:bg-slate-950 py-12 lg:py-20 transition-colors duration-300">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 mb-8 reveal-down">
          <Link href="/" className="hover:text-skagata-700 dark:hover:text-emerald-400">
            Beranda
          </Link>
          <ChevronRight className="w-3 h-3" />
          <span>Profil</span>
          <ChevronRight className="w-3 h-3" />
          <span className="font-semibold text-slate-800 dark:text-slate-200">
            Sambutan Kepala Sekolah
          </span>
        </nav>

        {/* Editorial Container */}
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 lg:p-12 border border-slate-200 dark:border-slate-800 shadow-card relative overflow-hidden">
          <div className="flex flex-col lg:flex-row gap-8 lg:gap-12 items-start">
            {/* Portrait & Badge */}
            <div className="w-full lg:w-72 flex-shrink-0 flex flex-col items-center text-center">
              <div className="relative w-48 h-60 sm:w-56 sm:h-72 rounded-[24px] overflow-hidden shadow-[var(--shadow-card)] hairline-border bg-[var(--bg-alt)] group">
                <img
                  src={
                    greeting.photo && !greeting.photo.includes("unsplash.com")
                      ? greeting.photo
                      : "/media/school/staff-331f777f37.webp"
                  }
                  alt={`${headmasterName} - Kepala SMKN 3 Yogyakarta`}
                  className="w-full h-full object-cover object-top group-hover:scale-[1.03] transition-transform duration-500 ease-apple motion-reduce:transform-none"
                />
              </div>

              <div className="mt-4 space-y-1">
                <h3 className="font-display font-semibold text-base text-[var(--text)]">
                  {headmasterName}
                </h3>
                <p className="text-[13px] text-[var(--brand-ink)] font-semibold">
                  Kepala Sekolah SMK Negeri 3 Yogyakarta
                </p>
                <p className="text-[13px] text-[var(--text-secondary)]">
                  {greeting.subtitle}
                </p>
              </div>

              <div className="mt-5 w-full bg-emerald-50 dark:bg-emerald-950/50 p-4 rounded-2xl border border-emerald-200/70 dark:border-emerald-800/40 text-left text-xs text-skagata-900 dark:text-emerald-300 space-y-2 shadow-subtle">
                <div className="flex items-center gap-1.5 font-bold text-skagata-800 dark:text-emerald-300">
                  <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                  <span>Prinsip Kepemimpinan:</span>
                </div>
                <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  "Kerja keras, kerja cerdas, kerja tuntas, kerja berkualitas dan kerja ikhlas untuk mensukseskan masa depan peserta didik."
                </p>
              </div>
            </div>

            {/* Editorial Speech Body */}
            <div className="flex-1 space-y-6 text-slate-700 dark:text-slate-200 leading-relaxed text-sm sm:text-base font-normal max-w-prose">
              <div className="border-b border-slate-100 dark:border-slate-800 pb-4">
                <Eyebrow className="mb-2">
                  Pesan kepala sekolah
                </Eyebrow>
                <h1 className="font-display font-semibold text-3xl sm:text-4xl text-[var(--brand-900)] mt-2 leading-tight tracking-[-0.025em]">
                  {greeting.title || "Sambutan Kepala Sekolah"}
                </h1>
              </div>

              <div className="relative pl-6 italic font-medium text-slate-800 dark:text-slate-100 border-l-4 border-emerald-500 text-sm sm:text-base bg-emerald-50/40 dark:bg-emerald-950/20 py-3.5 pr-4 rounded-r-xl">
                <Quote className="w-5 h-5 text-emerald-500 absolute -top-1 -left-2.5 fill-emerald-500" />
                <p className="font-semibold text-emerald-800 dark:text-emerald-300">
                  Assalamualaikum Warrahmatullahi Wabarakatuh
                </p>
                <p className="text-slate-600 dark:text-slate-300 text-xs sm:text-sm mt-0.5">
                  Salam sejahtera bagi kita semua
                </p>
              </div>

              {speechParagraphs.map((paragraph, index) => (
                <p key={index} className="leading-relaxed">
                  {paragraph}
                </p>
              ))}

              <div className="pt-6 border-t border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <p className="font-bold text-slate-900 dark:text-white text-sm sm:text-base">
                    Wassalamualaikum Warrahmatullahi Wabarakatuh
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    Yogyakarta, {schoolInfo?.name || "SMK Negeri 3 Yogyakarta"}
                  </p>
                </div>
                <div className="text-left sm:text-right">
                  <span className="text-xs text-slate-400 block">Kepala Sekolah</span>
                  <span className="font-display font-semibold text-slate-900 dark:text-emerald-300 text-base sm:text-lg block">
                    {headmasterName}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
