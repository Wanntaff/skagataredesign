"use client";

import React, { useState, useRef, useEffect } from "react";
import {
  ChevronRight,
  Check,
} from "lucide-react";
import PillarLogoIcon, { PillarLogoKind } from "@/components/home/PillarLogoIcon";

interface PillarItem {
  id: PillarLogoKind;
  name: string;
  shortDesc: string;
  title: string;
  desc: string;
  tags: string[];
  footerNote: string;
  photo: string;
  photoAlt: string;
  photoPosition?: string;
}

const PILLARS: PillarItem[] = [
  {
    id: "ketarunaan",
    name: "Ketarunaan",
    shortDesc: "Disiplin kerja, kepemimpinan & integritas",
    title: "Ketarunaan: Disiplin & Integritas Kerja",
    desc: "Pendidikan ketarunaan melatih kedisiplinan, ketahanan fisik, kepemimpinan, dan etika kerja agar siswa siap beradaptasi di lingkungan industri profesional dan kehidupan bermasyarakat.",
    tags: ["Disiplin Kerja", "Kepemimpinan Lapangan", "Etika Profesi Teknik"],
    footerNote: "Standar Pembinaan Karakter Taruna · Terintegrasi sejak 1952",
    // Art direction slot: taruna morning drill, natural light, 3:2
    photo: "/media/school/krida-1.webp",
    photoAlt: "Pembinaan fisik dan kedisiplinan taruna di lapangan SMKN 3 Yogyakarta",
    photoPosition: "object-center",
  },
  {
    id: "kewirausahaan",
    name: "Kewirausahaan",
    shortDesc: "Unit usaha Teaching Factory & BLUD",
    title: "Kewirausahaan: TEFA & BLUD Skagata",
    desc: "Melalui Teaching Factory (TEFA) dan Badan Layanan Umum Daerah (BLUD) Skagata Solutions, siswa terlibat langsung dalam pengerjaan order dan proyek riil dari mitra industri.",
    tags: ["Teaching Factory", "Produksi Proyek Riil", "Pengelolaan Usaha Terapan"],
    footerNote: "Unit Usaha Terakreditasi · Standar Industri DUDIKA",
    photo: "/media/school/modena-1.webp",
    photoAlt: "Pendampingan praktik unit usaha industri dan kemitraan MODENA di laboratorium",
    photoPosition: "object-top",
  },
  {
    id: "teknologi",
    name: "Teknologi 4.0",
    shortDesc: "Peralatan bengkel modern & lab industri",
    title: "Teknologi Terkini: Standar Industri 4.0",
    desc: "Pembelajaran kejuruan didukung mesin CNC industri presisi tinggi, laboratorium fiber optik, perangkat lunak BIM, studio siaran digital, serta kemitraan Modena Technical School.",
    tags: ["Mesin CNC Industri", "Fiber Optik & Cloud", "Kelas Industri Modena"],
    footerNote: "Bengkel & Laboratorium Berstandar Industri",
    photo: "/media/school/mesin-cover.webp",
    photoAlt: "Siswa mempraktikkan pemesinan presisi di bengkel teknik SMKN 3 Yogyakarta",
    photoPosition: "object-center",
  },
  {
    id: "budaya",
    name: "Budaya Luhur",
    shortDesc: "Tata krama & kearifan lokal Yogyakarta",
    title: "Budaya Luhur: Keistimewaan Yogyakarta",
    desc: "Menanamkan nilai sopan santun, tata krama, dan budi pekerti luhur dalam keseharian, termasuk upacara berbusana adat Gagrag Ngayogyakarta dan pelestarian seni budaya daerah.",
    tags: ["Tata Krama & Etika", "Upacara Gagrag Ngayogyakarta", "Pelestarian Seni Budaya"],
    footerNote: "Pendidikan Berbasis Karakter Adiluhung Mataram",
    photo: "/media/school/budaya-1.webp",
    photoAlt: "Upacara berbusana adat Gagrag Ngayogyakarta oleh civitas SMK Negeri 3 Yogyakarta",
    photoPosition: "object-[50%_20%]",
  },
];

export default function PillarStack() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [assemblingId, setAssemblingId] = useState<string | null>(null);
  const assembleTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const desktopTabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const mobileTabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const selectPillar = (idx: number) => {
    setActiveIndex(idx);
    const id = PILLARS[idx]?.id;
    if (!id) return;
    setAssemblingId(null);
    if (assembleTimerRef.current) clearTimeout(assembleTimerRef.current);
    window.requestAnimationFrame(() => {
      setAssemblingId(id);
      assembleTimerRef.current = setTimeout(() => setAssemblingId(null), 950);
    });
  };

  const current = PILLARS[activeIndex];

  useEffect(() => {
    return () => {
      if (assembleTimerRef.current) clearTimeout(assembleTimerRef.current);
    };
  }, []);

  const handleTabKeyDown = (
    e: React.KeyboardEvent<HTMLButtonElement>,
    idx: number,
    isMobile: boolean
  ) => {
    let nextIdx: number | null = null;
    if (e.key === (isMobile ? "ArrowRight" : "ArrowDown")) {
      nextIdx = (idx + 1) % PILLARS.length;
    } else if (e.key === (isMobile ? "ArrowLeft" : "ArrowUp")) {
      nextIdx = (idx - 1 + PILLARS.length) % PILLARS.length;
    } else if (e.key === "Home") {
      nextIdx = 0;
    } else if (e.key === "End") {
      nextIdx = PILLARS.length - 1;
    }

    if (nextIdx !== null) {
      e.preventDefault();
      selectPillar(nextIdx);
      const refs = isMobile ? mobileTabRefs.current : desktopTabRefs.current;
      refs[nextIdx]?.focus();
    }
  };

  return (
    <section
      id="pilar"
      aria-labelledby="pilar-heading"
      className="bg-[var(--bg)] py-[var(--section-py)] border-t-[0.5px] border-[var(--hairline)] w-full max-w-full"
    >
      <div className="max-w-[1200px] mx-auto px-5 sm:px-6 w-full">
        {/* Section Heading */}
        <div className="max-w-[64ch] mb-10 sm:mb-14 reveal-up">
          <span className="text-[14px] sm:text-[15px] font-semibold text-[var(--brand-ink)] block mb-2">
            Empat Pilar Pendidikan
          </span>
          <h2
            id="pilar-heading"
            className="font-semibold text-[clamp(32px,4.5vw,56px)] leading-[1.08] tracking-[-0.025em] text-[var(--text)]"
          >
            Fondasi karakter dan keahlian vokasi.
          </h2>
          <p className="mt-4 text-[17px] leading-[1.47] text-[var(--text-secondary)]">
            Pendidikan di SMK Negeri 3 Yogyakarta bertumpu pada keseimbangan disiplin taruna, jiwa wirausaha, penguasaan teknologi industri, dan budaya Yogyakarta.
          </p>
        </div>

        {/* Mobile: Horizontal Segmented Control */}
        <div className="lg:hidden mb-5 reveal-up delay-1">
          <div
            role="tablist"
            aria-label="Pilih pilar pendidikan"
            className="p-1.5 rounded-[16px] bg-[var(--bg-alt)] hairline-border flex items-center gap-1 overflow-x-auto hide-scrollbar"
          >
            {PILLARS.map((pillar, idx) => {
              const isSelected = idx === activeIndex;
              return (
                <button
                  key={pillar.id}
                  ref={(el) => {
                    mobileTabRefs.current[idx] = el;
                  }}
                  id={`pilar-mobile-tab-${pillar.id}`}
                  role="tab"
                  type="button"
                  aria-selected={isSelected}
                  aria-controls={`pilar-panel-${pillar.id}`}
                  tabIndex={isSelected ? 0 : -1}
                  onClick={() => setActiveIndex(idx)}
                  onKeyDown={(e) => handleTabKeyDown(e, idx, true)}
                  className={`min-h-[44px] px-4 py-2 rounded-[12px] text-[14px] whitespace-nowrap shrink-0 transition-all duration-200 ${
                    isSelected
                      ? "bg-[var(--surface)] dark:bg-[var(--surface-secondary)] text-[var(--text)] font-semibold shadow-[var(--shadow-sm)]"
                      : "text-[var(--text-secondary)] font-medium hover:text-[var(--text)]"
                  }`}
                >
                  {pillar.name}
                </button>
              );
            })}
          </div>
        </div>

        {/* Main Split: Desktop Grouped Inset List + Large Detail Card */}
        <div className="grid lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          {/* Desktop Left: iOS Settings Grouped Inset List */}
          <div
            role="tablist"
            aria-orientation="vertical"
            aria-label="Daftar empat pilar pendidikan"
            className="hidden lg:flex lg:col-span-5 flex-col p-2 rounded-[24px] bg-[var(--bg-alt)] hairline-border gap-1 reveal-left delay-1"
          >
            {PILLARS.map((pillar, idx) => {
              const isSelected = idx === activeIndex;

              return (
                <button
                  key={pillar.id}
                  ref={(el) => {
                    desktopTabRefs.current[idx] = el;
                  }}
                  id={`pilar-tab-${pillar.id}`}
                  role="tab"
                  type="button"
                  aria-selected={isSelected}
                  aria-controls={`pilar-panel-${pillar.id}`}
                  tabIndex={isSelected ? 0 : -1}
                  onClick={() => selectPillar(idx)}
                  onKeyDown={(e) => handleTabKeyDown(e, idx, false)}
                  className={`group w-full text-left p-4 rounded-[18px] flex items-center gap-4 min-h-[76px] transition-all duration-200 ease-apple ${
                    isSelected
                      ? "bg-[var(--surface)] shadow-[var(--shadow-sm)] text-[var(--text)]"
                      : "bg-transparent hover:bg-black/[0.04] text-[var(--text)]"
                  } ${assemblingId === pillar.id ? "pillar-assembling" : ""}`}
                >
                  {/* Custom 3D Multi-Part Animated SVG Pillar Logo (No cramped square box) */}
                  <PillarLogoIcon
                    kind={pillar.id}
                    className="w-12 h-12 shrink-0"
                  />

                  <span className="flex-1 min-w-0">
                    <span className="font-semibold text-[16px] text-[var(--text)] block leading-snug">
                      {pillar.name}
                    </span>
                    <span className="text-[13px] text-[var(--text-secondary)] block truncate mt-0.5">
                      {pillar.shortDesc}
                    </span>
                  </span>

                  <ChevronRight
                    className={`w-4 h-4 shrink-0 transition-transform duration-200 ${
                      isSelected
                        ? "text-[var(--brand-ink)] translate-x-0.5"
                        : "text-[var(--text-secondary)] opacity-60"
                    }`}
                    strokeWidth={1.5}
                    aria-hidden="true"
                  />
                </button>
              );
            })}
          </div>

          {/* Right: Large Photo-First Detail Card (radius 32px) */}
          <div className="lg:col-span-7 reveal-scale delay-2">
            <div
              key={current.id}
              id={`pilar-panel-${current.id}`}
              role="tabpanel"
              aria-labelledby={`pilar-tab-${current.id} pilar-mobile-tab-${current.id}`}
              tabIndex={0}
              className="pillar-panel-enter rounded-[24px] sm:rounded-[32px] bg-[var(--surface)] hairline-border shadow-[var(--shadow-card)] overflow-hidden"
            >
              {/* Real Campus Photography on Top (3:2 aspect) */}
              <div className="aspect-[16/10] sm:aspect-[3/2] w-full overflow-hidden bg-[var(--bg-alt)]">
                <img
                  src={current.photo}
                  alt={current.photoAlt}
                  width={900}
                  height={600}
                  loading="lazy"
                  decoding="async"
                  className={`w-full h-full object-cover ${current.photoPosition || "object-center"}`}
                />
              </div>

              {/* Detail Content */}
              <div className="p-6 sm:p-9">
                <h3 className="font-semibold text-[24px] sm:text-[28px] leading-[1.18] tracking-[-0.02em] text-[var(--text)]">
                  {current.title}
                </h3>

                <p className="mt-4 text-[17px] sm:text-[19px] leading-[1.5] text-[var(--text-secondary)] max-w-[64ch]">
                  {current.desc}
                </p>

                {/* Fokus Pembelajaran */}
                <div className="mt-7">
                  <span className="text-[13px] font-semibold text-[var(--text)] block mb-3">
                    Fokus pembelajaran
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {current.tags.map((tag) => (
                      <span
                        key={tag}
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full hairline-border bg-[var(--bg)] text-[13px] font-medium text-[var(--text)]"
                      >
                        <Check
                          className="w-3.5 h-3.5 text-[var(--brand-ink)] shrink-0"
                          strokeWidth={1.75}
                          aria-hidden="true"
                        />
                        <span>{tag}</span>
                      </span>
                    ))}
                  </div>
                </div>

                {/* Footer Attribution Line */}
                <div className="mt-8 pt-5 border-t-[0.5px] border-[var(--hairline)] text-[13px] text-[var(--text-secondary)]">
                  {current.footerNote}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
