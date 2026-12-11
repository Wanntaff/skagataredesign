"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Laptop,
  ChevronRight,
  ExternalLink,
  Search,
} from "lucide-react";
import { SERVICES_DATA } from "@/lib/data-initial";
import { useCMS } from "@/lib/store";

export default function LayananPage() {
  const { services, schoolInfo } = useCMS();
  const [filterCategory, setFilterCategory] = useState("Semua");
  const [search, setSearch] = useState("");

  const extraServices = [
    {
      id: "srv-legalisir",
      name: "Legalisasi Ijazah Online",
      badge: "Alumni",
      description: "Layanan permohonan legalisir ijazah dan transkrip nilai secara daring untuk alumni STM 2 Jetis.",
      url: "https://forms.gle/4ieEgX1dudo8ULyV9",
      icon: "ShieldCheck",
      category: "Administrasi",
    },
    {
      id: "srv-lsp",
      name: "LSP P1 SMKN 3 Yogyakarta",
      badge: "BNSP",
      description: "Portal Lembaga Sertifikasi Profesi Pihak Pertama terlisensi resmi Badan Nasional Sertifikasi Profesi.",
      url: "https://bnsp.go.id/detaillsp?id=1008",
      icon: "Award",
      category: "Akademik",
    },
    {
      id: "srv-jamu",
      name: "SIMPAN JAMU Mutu",
      badge: "Penjaminan Mutu",
      description: "Sistem Informasi Manajemen Penjaminan Mutu Internal pendidikan kejuruan berstandar ISO.",
      url: "http://smm.smkn3jogja.sch.id/",
      icon: "Database",
      category: "Administrasi",
    },
    {
      id: "srv-mendengar",
      name: "Skagata Mendengar (WBS)",
      badge: "Whistleblowing",
      description: "Kanal pengaduan aman dan aspirasi taruna, orang tua, dan masyarakat terbebas dari perundungan.",
      url: schoolInfo?.mendengarUrl || "https://kamimendengar.skagata.sch.id/",
      icon: "Megaphone",
      category: "Aspirasi",
    },
  ];

  const serviceSource = services && services.length > 0 ? services : SERVICES_DATA;

  const allServices = [
    ...serviceSource.map((s) => ({
      ...s,
      category: s.category === "LMS" || s.category === "Nilai" ? "Akademik" : s.category,
    })),
    ...extraServices,
  ];

  const categories = ["Semua", "Akademik", "Perpustakaan", "Cloud", "Aspirasi", "Administrasi"];

  const filtered = allServices.filter((s) => {
    const matchesCat = filterCategory === "Semua" || s.category === filterCategory;
    const matchesSearch =
      s.name.toLowerCase().includes(search.toLowerCase()) ||
      s.description.toLowerCase().includes(search.toLowerCase()) ||
      s.badge.toLowerCase().includes(search.toLowerCase());
    return matchesCat && matchesSearch;
  });

  return (
    <div className="bg-slate-50 dark:bg-slate-950 py-12 lg:py-20 transition-colors duration-300">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 mb-8 reveal-down">
          <Link href="/" className="hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors">
            Beranda
          </Link>
          <ChevronRight className="w-3 h-3" />
          <span className="font-semibold text-slate-800 dark:text-slate-200">Layanan Digital</span>
        </nav>

        {/* Title Header */}
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-10 border border-slate-200/90 dark:border-slate-800 shadow-sm mb-10">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 px-3 py-1 rounded-lg w-fit mb-2 border border-emerald-200/50 dark:border-emerald-800/40">
                <Laptop className="w-4 h-4" />
                <span>Layanan Digital Terpadu</span>
              </div>
              <h1 className="font-display font-black text-2xl sm:text-4xl text-slate-900 dark:text-white tracking-tight leading-tight">
                Direktori Layanan Digital & Portal Sekolah
              </h1>
              <p className="text-slate-500 dark:text-slate-400 text-xs sm:text-sm mt-1 leading-relaxed font-normal">
                Akses cepat ke portal akademik, administrasi, perpustakaan daring, dan saluran aspirasi SMKN 3 Yogyakarta.
              </p>
            </div>

            {/* Search */}
            <div className="relative w-full md:w-80">
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari portal layanan..."
                className="w-full text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-3 pl-10 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white text-slate-900 dark:text-white transition"
              />
              <Search className="w-4 h-4 absolute left-3.5 top-3.5 text-slate-400" />
            </div>
          </div>

          {/* Categories */}
          <div className="mt-6 pt-6 border-t border-slate-100 dark:border-slate-800 flex flex-wrap gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setFilterCategory(cat)}
                className={`text-xs px-3.5 py-1.5 rounded-xl font-bold transition-all duration-200 ${
                  filterCategory === cat
                    ? "bg-emerald-600 text-white shadow-sm"
                    : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Services Grid */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((srv) => (
            <a
              key={srv.id}
              href={srv.url}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200/90 dark:border-slate-800 shadow-sm hover:shadow-md hover:border-emerald-500/40 hover:-translate-y-0.5 transition-all duration-300 flex flex-col justify-between group"
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="text-[10px] font-mono font-bold uppercase tracking-wider px-2 py-0.5 rounded-md bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 border border-emerald-200/60 dark:border-emerald-800/40">
                    {srv.badge}
                  </span>
                  <span className="text-[11px] text-slate-400 font-medium">
                    {srv.category}
                  </span>
                </div>

                <h3 className="font-display font-bold text-base text-slate-900 dark:text-white group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
                  {srv.name}
                </h3>

                <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 leading-relaxed font-normal">
                  {srv.description}
                </p>
              </div>

              <div className="pt-4 mt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs font-semibold text-emerald-700 dark:text-emerald-400 group-hover:text-emerald-800 dark:group-hover:text-emerald-300 transition-colors">
                <span>Buka Layanan</span>
                <ExternalLink className="w-3.5 h-3.5 transform group-hover:translate-x-0.5 transition-transform" />
              </div>
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}
