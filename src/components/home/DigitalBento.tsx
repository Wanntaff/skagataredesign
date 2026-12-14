"use client";

import React, { useState } from "react";
import {
  Search,
  Award,
  Laptop,
  Video,
  BookOpen,
  Database,
  ShieldCheck,
  ClipboardList,
  Cloud,
  ExternalLink,
  GraduationCap,
} from "lucide-react";
import { useCMS } from "@/lib/store";

interface DigitalPortalItem {
  id: string;
  name: string;
  badge: string;
  desc: string;
  url: string;
  Icon: React.ElementType;
}

const SERVICE_ICON_MAP: Record<string, React.ElementType> = {
  GraduationCap,
  Chalkboard: Laptop,
  Laptop,
  Tv: Video,
  Video,
  BookOpen,
  Database,
  Award,
  Calculator: ClipboardList,
  ClipboardList,
  Cloud,
  ShieldCheck,
};

const PORTALS: DigitalPortalItem[] = [
  {
    id: "kelulusan",
    name: "Kelulusan",
    badge: "Tahun 2026",
    desc: "Informasi kelulusan siswa dan verifikasi dokumen tahun ajaran berjalan.",
    url: "https://kelulusansmk.my.id",
    Icon: Award,
  },
  {
    id: "kelasiber",
    name: "Kelasiber",
    badge: "E-Learning",
    desc: "Platform pembelajaran daring berbasis Moodle untuk materi dan ujian.",
    url: "http://kelasiber.skagata.sch.id",
    Icon: Laptop,
  },
  {
    id: "skagatatv",
    name: "Skagata TV",
    badge: "Kanal Video",
    desc: "Saluran YouTube resmi karya siswa, liputan kegiatan, dan dokumentasi.",
    url: "https://www.youtube.com/c/SkagataTV/videos",
    Icon: Video,
  },
  {
    id: "opac",
    name: "OPAC Widura",
    badge: "Perpustakaan",
    desc: "Katalog pencarian koleksi buku dan referensi Perpustakaan Widura.",
    url: "http://opac.smkn3jogja.sch.id:5776/",
    Icon: BookOpen,
  },
  {
    id: "dapodik",
    name: "Dapodik",
    badge: "Kemdikbud",
    desc: "Pangkalan data pokok pendidikan untuk informasi guru, staf, dan siswa.",
    url: "http://sia.smkn3jogja.sch.id:5774",
    Icon: Database,
  },
  {
    id: "rspk",
    name: "RSPK",
    badge: "Pusat Keunggulan",
    desc: "Aplikasi penilaian dan pelaporan program SMK Pusat Keunggulan.",
    url: "http://sia.smkn3jogja.sch.id:7252",
    Icon: ShieldCheck,
  },
  {
    id: "mpd",
    name: "MPD Penilaian",
    badge: "Nilai Siswa",
    desc: "Sistem penilaian bagi guru dan wali kelas untuk rekap nilai rapor.",
    url: "http://sia.smkn3jogja.sch.id:3780/",
    Icon: ClipboardList,
  },
  {
    id: "paperless",
    name: "Paperless Cloud",
    badge: "Penyimpanan",
    desc: "Penyimpanan berkas administrasi dan arsip dokumen digital sekolah.",
    url: "http://cloud.skagata.sch.id:9070/",
    Icon: Cloud,
  },
];

export default function DigitalBento() {
  const { services } = useCMS();
  const [filterQuery, setFilterQuery] = useState("");

  const activePortals: DigitalPortalItem[] =
    services && services.length > 0
      ? services.map((s) => ({
          id: s.id,
          name: s.name,
          badge: s.badge,
          desc: s.description,
          url: s.url,
          Icon: SERVICE_ICON_MAP[s.icon] || Laptop,
        }))
      : PORTALS;

  const q = filterQuery.trim().toLowerCase();
  const filteredPortals = activePortals.filter(
    (s) =>
      s.name.toLowerCase().includes(q) ||
      s.desc.toLowerCase().includes(q) ||
      s.badge.toLowerCase().includes(q)
  );

  return (
    <section
      id="layanan-digital"
      aria-labelledby="digital-heading"
      className="bg-[var(--bg-alt)] py-[var(--section-py)] border-t-[0.5px] border-[var(--hairline)] w-full max-w-full"
    >
      <div className="max-w-[1200px] mx-auto px-5 sm:px-6 w-full">
        {/* Header with Filter Search */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 sm:gap-6 mb-6 sm:mb-14 reveal-up">
          <div className="max-w-[60ch]">
            <span className="text-[13px] sm:text-[15px] font-semibold text-[var(--brand-ink)] block mb-1.5 sm:mb-2">
              Direktori Layanan Digital
            </span>
            <h2
              id="digital-heading"
              className="font-semibold text-[clamp(28px,4.5vw,56px)] leading-[1.08] tracking-[-0.025em] text-[var(--text)]"
            >
              Portal Akademik &amp; Administrasi
            </h2>
            <p className="mt-2.5 sm:mt-4 text-[15px] sm:text-[17px] leading-[1.45] sm:leading-[1.47] text-[var(--text-secondary)]">
              Akses cepat portal pembelajaran daring, administrasi sekolah, perpustakaan, dan pangkalan data resmi.
            </p>
          </div>

          <div className="relative w-full sm:w-72 shrink-0">
            <label htmlFor="portalSearch" className="sr-only">
              Cari layanan digital sekolah
            </label>
            <input
              type="text"
              id="portalSearch"
              value={filterQuery}
              onChange={(e) => setFilterQuery(e.target.value)}
              placeholder="Cari layanan digital..."
              className="w-full min-h-[44px] bg-[var(--surface)] dark:bg-[var(--surface-secondary)] hairline-border rounded-full pl-11 pr-4 text-[14px] text-[var(--text)] placeholder-[var(--text-secondary)] focus:outline-none shadow-[var(--shadow-sm)]"
            />
            <Search
              className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-[var(--text-secondary)]"
              strokeWidth={1.5}
              aria-hidden="true"
            />
          </div>
        </div>

        {/* Empty State (R-27) */}
        {filteredPortals.length === 0 ? (
          <div className="rounded-[24px] bg-[var(--surface)] dark:bg-[var(--surface-secondary)] hairline-border p-10 text-center">
            <p className="text-[16px] text-[var(--text-secondary)]">
              Tidak ditemukan layanan dengan kata kunci &ldquo;{filterQuery}&rdquo;.
            </p>
            <button
              type="button"
              onClick={() => setFilterQuery("")}
              className="mt-4 inline-flex items-center justify-center min-h-[44px] px-5 rounded-full bg-[var(--brand-600)] text-white text-[14px] font-semibold"
            >
              Tampilkan semua layanan
            </button>
          </div>
        ) : (
          <div
            id="portalGrid"
            className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5 w-full"
          >
            {filteredPortals.map((portal, idx) => {
              const Icon = portal.Icon;
              const delayClass = `delay-${(idx % 4) + 1}`;
              return (
                <a
                  key={portal.id}
                  href={portal.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`group rounded-[20px] sm:rounded-[24px] bg-[var(--surface)] dark:bg-[var(--surface-secondary)] hairline-border shadow-[var(--shadow-sm)] hover:shadow-[var(--shadow-card)] hover:-translate-y-1 p-4 sm:p-6 flex flex-col justify-between gap-3 sm:gap-6 reveal-up reveal-card ${delayClass}`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-2 sm:gap-3">
                      <Icon
                        className="w-5 h-5 sm:w-6 sm:h-6 text-[var(--brand-ink)] shrink-0"
                        strokeWidth={1.5}
                        aria-hidden="true"
                      />
                      <span className="text-[11px] sm:text-[12px] text-[var(--text-secondary)] text-right truncate">
                        {portal.badge}
                      </span>
                    </div>

                    <h3 className="mt-2.5 sm:mt-5 font-semibold text-[15px] sm:text-[18px] leading-snug text-[var(--text)] group-hover:text-[var(--brand-ink)] transition-colors">
                      {portal.name}
                    </h3>
                    <p className="mt-1 sm:mt-2 text-[12px] sm:text-[14px] leading-[1.4] sm:leading-[1.47] text-[var(--text-secondary)] line-clamp-2 sm:line-clamp-none">
                      {portal.desc}
                    </p>
                  </div>

                  <div className="pt-2.5 sm:pt-4 border-t-[0.5px] border-[var(--hairline)] flex items-center justify-between text-[12px] sm:text-[13px] font-semibold text-[var(--brand-ink)]">
                    <span>Buka layanan</span>
                    <ExternalLink
                      className="w-3.5 h-3.5 opacity-75 group-hover:translate-x-0.5 transition-transform"
                      strokeWidth={1.5}
                      aria-hidden="true"
                    />
                  </div>
                </a>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
