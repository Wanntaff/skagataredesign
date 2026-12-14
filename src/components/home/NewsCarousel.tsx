"use client";

import React, { useState, useRef, useMemo } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useCMS } from "@/lib/store";

interface NewsItem {
  id: string;
  categoryBadge: string;
  date: string;
  title: string;
  excerpt: string;
  image: string;
  link: string;
}

const FALLBACK_BERITA_ITEMS: NewsItem[] = [
  {
    id: "berita-1",
    categoryBadge: "Internasional",
    date: "8 September 2026",
    title: "SMKN 3 Yogyakarta Perluas Akses Kebekerjaan ke Jepang",
    excerpt:
      "Memperkuat jembatan penyaluran alumni teknik bekerja di industri konstruksi Tokyo dan Osaka dengan visa kerja kejuruan khusus.",
    image: "/media/school/jepang-2.webp",
    link: "/kabar/smkn-3-yogyakarta-perluas-akses-kebekerjaan-ke-jepang-hadirkan-owner-perusahaan-konstruksi",
  },
  {
    id: "berita-2",
    categoryBadge: "Adiwiyata",
    date: "12 Juni 2026",
    title: "Komitmen Mewujudkan Sekolah Bersih Bebas Sampah Plastik",
    excerpt:
      "Lingkungan sekolah yang bersih, sehat, dan berbudaya lingkungan hidup menjadi gerakan bersama seluruh warga kampus Jetis.",
    image: "/media/school/modena-2.webp",
    link: "/kabar",
  },
  {
    id: "berita-3",
    categoryBadge: "Budaya DIY",
    date: "31 Agustus 2026",
    title: "Upacara Berbahasa Jawa dan Busana Gagrag Yogyakarta",
    excerpt:
      "Penanaman karakter sopan santun dan keluhuran budi pekerti Yogyakarta bagi seluruh siswa SMKN 3 Yogyakarta.",
    image: "/media/school/budaya-1.webp",
    link: "/kabar",
  },
  {
    id: "berita-4",
    categoryBadge: "Kemitraan Industri",
    date: "19 Agustus 2026",
    title: "Kelas MODENA Disiapkan Jadi Modena Technical School",
    excerpt:
      "Program link-and-match menghadirkan sertifikasi kompetensi industri peralatan rumah tangga berstandar global.",
    image: "/media/school/modena-1.webp",
    link: "/kabar",
  },
];

const FALLBACK_PENGUMUMAN_ITEMS: NewsItem[] = [
  {
    id: "peng-1",
    categoryBadge: "SPMB Resmi",
    date: "26 Juni 2026",
    title: "Pengumuman Hasil Seleksi SPMB 2026 SMK Negeri 3 Yogyakarta",
    excerpt:
      "Hasil seleksi jalur zonasi, afirmasi, dan prestasi dapat diakses secara transparan melalui portal resmi.",
    image: "/media/school/gerbang.webp",
    link: "/kabar?category=SPMB",
  },
  {
    id: "peng-2",
    categoryBadge: "Berkas Resmi",
    date: "25 Juni 2026",
    title: "Berkas Daftar Ulang SPMB Tahun 2026 Calon Siswa Baru",
    excerpt:
      "Unduh dan lengkapi persyaratan daftar ulang SPMB 2026: Surat Pernyataan Ketarunaan, Tata Tertib, dan Registrasi.",
    image: "/media/school/krida-1.webp",
    link: "/kabar?category=SPMB",
  },
];

const FALLBACK_ARTIKEL_ITEMS: NewsItem[] = [
  {
    id: "art-1",
    categoryBadge: "Kompetisi Vokasi",
    date: "8 April 2026",
    title: "SMKN 3 Yogyakarta Jadi Tuan Rumah LKS Tingkat Provinsi DIY 2026",
    excerpt:
      "Standar kompetensi bidang pengelasan, elektronika, pemesinan, dan instalasi ketenagalistrikan.",
    image: "/media/school/lks-2.webp",
    link: "/kabar",
  },
  {
    id: "art-2",
    categoryBadge: "Karir Industri",
    date: "19 September 2025",
    title: "Career Day Skagata Jembatani Lulusan dengan Dunia Kerja",
    excerpt:
      "Wawancara kerja langsung oleh puluhan mitra industri manufaktur, otomotif, konstruksi, dan teknologi informasi.",
    image: "/media/school/modena-2.webp",
    link: "/karir",
  },
];

export default function NewsCarousel() {
  const { posts, announcement } = useCMS();
  const [activeTab, setActiveTab] = useState<"berita" | "pengumuman" | "artikel">("berita");
  const carouselRef = useRef<HTMLDivElement>(null);

  const tabConfig = useMemo(() => {
    const beritaList = (posts || []).filter((p) => p.category === "Berita");
    const pengumumanList = (posts || []).filter(
      (p) => p.category === "Pengumuman" || p.category === "SPMB"
    );
    const artikelList = (posts || []).filter((p) => p.category === "Artikel");

    const mapPostToItem = (p: any): NewsItem => ({
      id: p.id,
      categoryBadge: p.category,
      date: p.publishedAt || "Terbaru",
      title: p.title,
      excerpt: p.excerpt || "",
      image: p.coverImage || "/media/school/gerbang.webp",
      link: `/kabar/${p.slug}`,
    });

    return {
      berita: {
        javanese: "ꦧꦺꦫꦶꦠ",
        title: "Kabar & Kegiatan Terbaru",
        subtitle: "Liputan kegiatan kampus, kerja sama industri, dan capaian siswa.",
        items: beritaList.length > 0 ? beritaList.map(mapPostToItem) : FALLBACK_BERITA_ITEMS,
        allLabel: "Semua Berita",
        allLink: "/kabar?category=Berita",
      },
      pengumuman: {
        javanese: "ꦥꦺꦔꦸꦩꦸꦩꦤ꧀",
        title: "Pengumuman Resmi",
        subtitle: "Informasi penerimaan siswa baru (SPMB), jadwal akademik, dan edaran.",
        items:
          pengumumanList.length > 0
            ? pengumumanList.map(mapPostToItem)
            : FALLBACK_PENGUMUMAN_ITEMS,
        allLabel: "Semua Pengumuman",
        allLink: "/kabar?category=Pengumuman",
      },
      artikel: {
        javanese: "ꦄꦂꦠꦶꦏꦺꦭ꧀",
        title: "Artikel & Wawasan Kejuruan",
        subtitle: "Ulasan praktik teknik, teknologi industri, dan pembelajaran vokasi.",
        items: artikelList.length > 0 ? artikelList.map(mapPostToItem) : FALLBACK_ARTIKEL_ITEMS,
        allLabel: "Semua Artikel",
        allLink: "/kabar?category=Artikel",
      },
    };
  }, [posts]);

  const activeMeta = tabConfig[activeTab];

  const handleTabChange = (tab: "berita" | "pengumuman" | "artikel") => {
    setActiveTab(tab);
    carouselRef.current?.scrollTo({ left: 0, behavior: "smooth" });
  };

  const scrollCarousel = (direction: -1 | 1) => {
    carouselRef.current?.scrollBy({ left: direction * 340, behavior: "smooth" });
  };

  return (
    <section
      id="berita"
      aria-labelledby="news-heading"
      className="bg-[var(--bg)] py-[var(--section-py)] border-t-[0.5px] border-[var(--hairline)] w-full max-w-full"
    >
      <div className="max-w-[1200px] mx-auto px-5 sm:px-6 w-full">
        {announcement?.enabled && announcement.text && (
          <div
            role="status"
            className="mb-6 sm:mb-10 rounded-[20px] bg-[var(--surface)] dark:bg-[var(--surface-secondary)] hairline-border shadow-[var(--shadow-sm)] px-4 sm:px-6 py-3.5 sm:py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
          >
            <div className="flex items-start sm:items-center gap-3 min-w-0">
              <span
                aria-hidden="true"
                className={`w-2 h-2 rounded-full shrink-0 mt-1.5 sm:mt-0 ${
                  announcement.theme === "amber"
                    ? "bg-[#D97706]"
                    : announcement.theme === "indigo"
                    ? "bg-[#2563EB]"
                    : "bg-[var(--brand-600)]"
                }`}
              />
              <div className="min-w-0">
                {announcement.badge && (
                  <span className="text-[12px] font-semibold text-[var(--brand-ink)] block sm:inline sm:mr-2">
                    {announcement.badge}
                  </span>
                )}
                <span className="text-[14px] text-[var(--text)] leading-snug">
                  {announcement.text}
                </span>
              </div>
            </div>
            {announcement.linkUrl && (
              <Link
                href={announcement.linkUrl}
                className="inline-flex items-center gap-1 text-[13px] font-semibold text-[var(--brand-ink)] hover:underline underline-offset-4 shrink-0"
              >
                <span>{announcement.linkText || "Selengkapnya"}</span>
                <ChevronRight className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />
              </Link>
            )}
          </div>
        )}

        {/* Header & Segmented Tabs */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 sm:gap-6 mb-6 sm:mb-10 reveal-up">
          <div className="max-w-[60ch]">
            <span
              lang="jv"
              className="font-aksara text-[18px] sm:text-[20px] text-[var(--brand-ink)] block mb-1.5 sm:mb-2"
            >
              {activeMeta.javanese}
            </span>
            <h2
              id="news-heading"
              className="font-semibold text-[clamp(28px,4.5vw,56px)] leading-[1.08] tracking-[-0.025em] text-[var(--text)]"
            >
              {activeMeta.title}
            </h2>
            <p className="mt-2 sm:mt-3 text-[15px] sm:text-[17px] leading-[1.45] sm:leading-[1.47] text-[var(--text-secondary)]">
              {activeMeta.subtitle}
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-between sm:justify-end gap-3 shrink-0">
            <div
              role="tablist"
              aria-label="Kategori kabar sekolah"
              className="p-1.5 rounded-[16px] bg-[var(--bg-alt)] hairline-border grid grid-cols-3 sm:flex items-center gap-1 w-full sm:w-auto"
            >
              {(["berita", "pengumuman", "artikel"] as const).map((tab) => {
                const isSelected = activeTab === tab;
                const label =
                  tab === "berita" ? "Berita" : tab === "pengumuman" ? "Pengumuman" : "Artikel";
                return (
                  <button
                    key={tab}
                    role="tab"
                    type="button"
                    aria-selected={isSelected}
                    onClick={() => handleTabChange(tab)}
                    className={`min-h-[44px] px-2 sm:px-4 rounded-[12px] text-[13px] sm:text-[14px] text-center transition-all duration-200 ${
                      isSelected
                        ? "bg-[var(--surface)] dark:bg-[var(--surface-secondary)] text-[var(--text)] font-semibold shadow-[var(--shadow-sm)]"
                        : "text-[var(--text-secondary)] font-medium hover:text-[var(--text)]"
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>

            <div className="hidden sm:flex items-center gap-2">
              <button
                type="button"
                onClick={() => scrollCarousel(-1)}
                aria-label="Berita sebelumnya"
                className="w-11 h-11 rounded-full liquid-glass shadow-[var(--shadow-sm)] text-[var(--text)] flex items-center justify-center hover:scale-[1.04] active:scale-[0.96] transition-transform duration-200"
              >
                <ChevronLeft className="w-5 h-5" strokeWidth={1.5} aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => scrollCarousel(1)}
                aria-label="Berita berikutnya"
                className="w-11 h-11 rounded-full liquid-glass shadow-[var(--shadow-sm)] text-[var(--text)] flex items-center justify-center hover:scale-[1.04] active:scale-[0.96] transition-transform duration-200"
              >
                <ChevronRight className="w-5 h-5" strokeWidth={1.5} aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>

        {/* Horizontal Swipe Track */}
        <div
          ref={carouselRef}
          className="flex gap-4 sm:gap-5 overflow-x-auto hide-scrollbar scroll-smooth snap-x snap-mandatory py-2 -mx-5 px-5 sm:mx-0 sm:px-0.5 sm:[mask-image:linear-gradient(to_right,transparent,black_20px,black_calc(100%-20px),transparent)]"
        >
          {activeMeta.items.map((item, idx) => (
            <article
              key={item.id}
              className={`group w-[80vw] max-w-[300px] sm:w-[340px] shrink-0 snap-start rounded-[20px] sm:rounded-[24px] bg-[var(--surface)] hairline-border shadow-[var(--shadow-sm)] hover:shadow-[var(--shadow-card)] hover:-translate-y-1 flex flex-col justify-between overflow-hidden reveal-up reveal-card delay-${Math.min((idx % 4) + 1, 4)}`}
            >
              <div>
                <div className="aspect-[16/10] w-full overflow-hidden bg-[var(--bg-alt)]">
                  <img
                    src={item.image}
                    alt={item.title}
                    width={340}
                    height={212}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover transition-transform duration-500 ease-apple group-hover:scale-[1.03]"
                    onError={(e) => {
                      e.currentTarget.src = "/media/school/gerbang.webp";
                    }}
                  />
                </div>

                <div className="p-5 sm:p-6">
                  <div className="flex items-center justify-between gap-2 text-[12px] mb-2">
                    <span className="font-semibold text-[var(--brand-ink)]">
                      {item.categoryBadge}
                    </span>
                    <span className="text-[var(--text-secondary)]">
                      {item.date}
                    </span>
                  </div>

                  <h3 className="font-semibold text-[17px] sm:text-[18px] leading-[1.3] tracking-[-0.015em] text-[var(--text)] line-clamp-2 group-hover:text-[var(--brand-ink)] transition-colors">
                    <Link href={item.link}>{item.title}</Link>
                  </h3>

                  <p className="mt-2 text-[14px] leading-[1.45] sm:leading-[1.47] text-[var(--text-secondary)] line-clamp-3">
                    {item.excerpt}
                  </p>
                </div>
              </div>

              <div className="px-5 pb-4 sm:px-6 sm:pb-6 pt-2.5 sm:pt-3 border-t-[0.5px] border-[var(--hairline)]">
                <Link
                  href={item.link}
                  aria-label={`Baca selengkapnya: ${item.title}`}
                  className="inline-flex items-center min-h-[44px] text-[14px] font-semibold text-[var(--brand-ink)] hover:underline underline-offset-4"
                >
                  Baca selengkapnya
                </Link>
              </div>
            </article>
          ))}
        </div>

        <div className="mt-4 sm:mt-8 flex justify-start sm:justify-end reveal-up delay-2">
          <Link
            href={activeMeta.allLink}
            className="inline-flex items-center min-h-[44px] text-[14px] font-semibold text-[var(--brand-ink)] hover:underline underline-offset-4"
          >
            {activeMeta.allLabel}
          </Link>
        </div>
      </div>
    </section>
  );
}
