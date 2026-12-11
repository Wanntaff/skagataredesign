"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Briefcase,
  Search,
  MapPin,
  Calendar,
  ChevronRight,
  ExternalLink,
  CheckCircle,
  Building2,
  Globe2,
  Send,
} from "lucide-react";
import { JOBS_DATA, DEFAULT_CAREER_SETTINGS } from "@/lib/data-initial";
import { useCMS } from "@/lib/store";
import ProgramPhotoCard from "@/components/ui/ProgramPhotoCard";

export default function KarirPage() {
  const { jobs, careerSettings } = useCMS();
  const career = careerSettings || DEFAULT_CAREER_SETTINGS;
  const [filterType, setFilterType] = useState("Semua");
  const [submitted, setSubmitted] = useState(false);

  const types = ["Semua", "Full-Time", "Program Karir Jepang", "Magang Industri"];

  const jobList = jobs && jobs.length > 0 ? jobs : JOBS_DATA;

  const filteredJobs = jobList.filter((job) => {
    return filterType === "Semua" || job.type === filterType;
  });

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <div className="bg-slate-50 dark:bg-slate-950 py-12 lg:py-20 transition-colors duration-300">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 mb-8 reveal-down">
          <Link href="/" className="hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors">
            Beranda
          </Link>
          <ChevronRight className="w-3 h-3" />
          <span className="font-semibold text-slate-800 dark:text-slate-200">Bursa Kerja Khusus (BKK)</span>
        </nav>

        {/* Hero Header */}
        <div className="bg-slate-900 rounded-3xl p-6 sm:p-10 lg:p-12 text-white shadow-xl mb-10 relative overflow-hidden border border-slate-800">
          <div className="relative z-10 grid md:grid-cols-12 gap-8 items-center">
            <div className="md:col-span-8 space-y-4">
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-400 bg-emerald-500/10 px-3 py-1 rounded-lg border border-emerald-500/20 inline-flex items-center gap-1.5">
                <Globe2 className="w-3.5 h-3.5" />
                <span>{career.badge}</span>
              </span>

              <h1 className="font-display font-black text-2xl sm:text-4xl lg:text-5xl leading-tight tracking-tight text-white">
                {career.title}
              </h1>

              <p className="text-slate-300 text-xs sm:text-sm leading-relaxed max-w-2xl font-normal">
                {career.description}
              </p>
            </div>

            <div className="md:col-span-4">
              <ProgramPhotoCard
                src={career.photoUrl}
                alt={career.photoTitle || "Bursa Kerja & Penyaluran Karir SMKN 3 Yogyakarta"}
                eyebrow={career.photoBadge || "Bursa kerja & magang"}
                title={career.photoTitle || "Penyaluran Lulusan ke Dunia Industri"}
                meta="BKK Skagata · SMKN 3 Yogyakarta"
                priority
                reveal={false}
              />
            </div>
          </div>
        </div>

        {/* Filter Types */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
          <div className="flex flex-wrap gap-2">
            {types.map((type) => (
              <button
                key={type}
                onClick={() => setFilterType(type)}
                className={`text-xs px-4 py-2 rounded-xl font-bold transition-all duration-200 ${
                  filterType === type
                    ? "bg-emerald-600 text-white shadow-sm"
                    : "bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800"
                }`}
              >
                {type}
              </button>
            ))}
          </div>

          <a
            href="https://smkn3yk.sch.id/telusuri/lowongan"
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 hover:text-emerald-800 dark:hover:text-emerald-300 flex items-center gap-1.5 transition-colors"
          >
            <span>Kunjungi Portal Bursa Kerja SMK</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>

        {/* Lowongan Grid & Registrasi */}
        <div className="grid lg:grid-cols-12 gap-8">
          {/* Job List */}
          <div className="lg:col-span-8 space-y-5">
            {filteredJobs.map((job) => (
              <div
                key={job.id}
                className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200/90 dark:border-slate-800 shadow-sm hover:shadow-md transition-all duration-300 space-y-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <span
                      className={`text-[10px] font-mono font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-md ${
                        job.type === "Program Karir Jepang"
                          ? "bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-400 border border-rose-200 dark:border-rose-800"
                          : "bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800"
                      }`}
                    >
                      {job.type}
                    </span>
                    <h3 className="font-display font-bold text-base sm:text-lg text-slate-900 dark:text-white mt-2">
                      {job.title}
                    </h3>
                    <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 mt-0.5 flex items-center gap-1.5">
                      <Building2 className="w-3.5 h-3.5" />
                      <span>{job.company}</span>
                    </p>
                  </div>

                  <div className="text-right text-xs text-slate-400 space-y-1">
                    <div className="flex items-center gap-1 text-slate-600 dark:text-slate-300 justify-end">
                      <MapPin className="w-3.5 h-3.5 text-slate-400" />
                      <span>{job.location}</span>
                    </div>
                    <div className="flex items-center gap-1 text-slate-400 justify-end">
                      <Calendar className="w-3.5 h-3.5" />
                      <span>Batas: {job.deadline}</span>
                    </div>
                  </div>
                </div>

                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed font-normal">
                  {job.description}
                </p>

                <div className="pt-3 border-t border-slate-100 dark:border-slate-800">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 block mb-2">
                    Kualifikasi Utama:
                  </span>
                  <div className="grid sm:grid-cols-2 gap-2">
                    {job.requirements.map((req, idx) => (
                      <div key={idx} className="flex items-start gap-1.5 text-xs text-slate-700 dark:text-slate-300">
                        <CheckCircle className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 mt-0.5 flex-shrink-0" />
                        <span>{req}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="pt-2 flex items-center justify-between">
                  <span className="text-[11px] text-slate-400 font-medium">
                    Status: <span className="text-emerald-600 dark:text-emerald-400 font-semibold">Pendaftaran Dibuka</span>
                  </span>
                  <a
                    href={job.linkApply}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold transition flex items-center gap-1.5 shadow-sm"
                  >
                    <span>Lamar Lowongan</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            ))}
          </div>

          {/* Registration Sidebar */}
          <div className="lg:col-span-4 space-y-6">
            <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200/90 dark:border-slate-800 shadow-sm space-y-4">
              <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-400">
                <Briefcase className="w-5 h-5" />
                <h3 className="font-display font-bold text-base text-slate-900 dark:text-white">
                  Daftar Talenta Alumni
                </h3>
              </div>

              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed font-normal">
                Taruna tingkat akhir atau alumni STM 2 Jetis? Daftarkan profil Anda di database BKK untuk mendapatkan informasi lowongan dan rekrutmen dari mitra industri.
              </p>

              {submitted ? (
                <div className="p-4 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 rounded-xl text-xs border border-emerald-200 dark:border-emerald-800">
                  Data talenta Anda telah tercatat di BKK SMKN 3 Yogyakarta. Petugas BKK akan menghubungi Anda saat ada lowongan yang relevan.
                </div>
              ) : (
                <form onSubmit={handleFormSubmit} className="space-y-3 text-xs">
                  <div>
                    <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">Nama Lengkap</label>
                    <input
                      type="text"
                      required
                      placeholder="Nama taruna/alumni..."
                      className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none text-slate-900 dark:text-white"
                    />
                  </div>

                  <div>
                    <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">Program Keahlian</label>
                    <select
                      required
                      className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none text-slate-900 dark:text-white"
                    >
                      <option value="">Pilih Jurusan...</option>
                      <option value="BP">Broadcasting & Perfilman (BP)</option>
                      <option value="TJKT">Teknik Jaringan Komputer & Telko (TJKT)</option>
                      <option value="DPIB">Desain Pemodelan & Info Bangunan (DPIB)</option>
                      <option value="TKP">Teknik Konstruksi & Perumahan (TKP)</option>
                      <option value="TE">Teknik Elektronika (TE)</option>
                      <option value="TITL">Teknik Ketenagalistrikan (TITL)</option>
                      <option value="TKRO">Teknik Kendaraan Ringan Otomotif (TKRO)</option>
                      <option value="TP">Teknik Pemesinan (TP)</option>
                    </select>
                  </div>

                  <div>
                    <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">Tahun Lulus / Kelas</label>
                    <input
                      type="text"
                      required
                      placeholder="Contoh: 2026 atau Kelas XII"
                      className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none text-slate-900 dark:text-white"
                    />
                  </div>

                  <div>
                    <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">Nomor WhatsApp</label>
                    <input
                      type="tel"
                      required
                      placeholder="08xxxxxxxxxx"
                      className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none text-slate-900 dark:text-white"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-bold transition flex items-center justify-center gap-1.5 shadow-sm"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Daftarkan Profil BKK</span>
                  </button>
                </form>
              )}
            </div>

            {/* Kontak BKK */}
            <div className="bg-slate-100 dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 text-xs space-y-2 text-slate-600 dark:text-slate-400">
              <span className="font-bold text-slate-900 dark:text-white block">Kontak BKK SMKN 3 Yogyakarta:</span>
              <p>Ruang BKK Kampus SMKN 3 Yogyakarta</p>
              <p>Telepon: (0274) 513503 Ext. BKK</p>
              <p>Email: bkk@smkn3jogja.sch.id</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
