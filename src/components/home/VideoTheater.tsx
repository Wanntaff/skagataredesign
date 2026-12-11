"use client";

import React, { useState, useEffect, useRef } from "react";
import { Play, ExternalLink, ChevronLeft, ChevronRight } from "lucide-react";
import { useCMS } from "@/lib/store";

interface GalleryVideoItem {
  id: string;
  title: string;
  subtitle: string;
  fullTitle: string;
  description: string;
  poster: string;
}

const DEFAULT_VIDEO_LIST: GalleryVideoItem[] = [
  {
    id: "tJhzVg7Nq4g",
    title: "Profil Utama SMKN 3 Yogyakarta",
    subtitle: "Profil Resmi Sekolah",
    fullTitle: "Profil Resmi SMK Negeri 3 Yogyakarta",
    description:
      "Gambaran menyeluruh bengkel teknik, pembelajaran industri, dan kehidupan taruna di STM 2 Jetis Yogyakarta.",
    poster: "/media/school/video-profil.webp",
  },
  {
    id: "7OoOmmRb5Ek",
    title: "Ketarunaan Skagata (Bagian 1)",
    subtitle: "Pembinaan Disiplin Taruna",
    fullTitle: "Pendidikan Karakter Berbasis Ketarunaan (Bagian 1)",
    description:
      "Dokumentasi pembinaan fisik, mental, dan tata laksana apel taruna di lapangan sekolah.",
    poster: "/media/school/video-taruna-1.webp",
  },
  {
    id: "URLFZN5JZUg",
    title: "Ketarunaan Skagata (Bagian 2)",
    subtitle: "Kedisiplinan & Baris Berbaris",
    fullTitle: "Pendidikan Karakter Berbasis Ketarunaan (Bagian 2)",
    description:
      "Latihan kedisiplinan dan pembentukan etos kerja siswa siap terjun di dunia kerja.",
    poster: "/media/school/video-taruna-2.webp",
  },
  {
    id: "o3Kzq2jUre0",
    title: "Sambutan Sri Sultan HB X",
    subtitle: "Gubernur D.I. Yogyakarta",
    fullTitle: "Sambutan Khusus Sri Sultan Hamengkubuwono X",
    description:
      "Pesan Gubernur D.I. Yogyakarta atas peran pendidikan kejuruan SMKN 3 Yogyakarta.",
    poster: "/media/school/sultan.webp",
  },
  {
    id: "72o_zv3jei4",
    title: "Pesan Ditjen Vokasi Kemendikbud",
    subtitle: "Wikan Sakarinto, Ph.D.",
    fullTitle: "Apresiasi Ditjen Pendidikan Vokasi Kemendikbud",
    description:
      "Pesan Wikan Sakarinto, Ph.D. tentang penyelarasan kurikulum vokasi dan karakter lulusan SMK.",
    poster: "/media/school/wikan.webp",
  },
  {
    id: "-_1paxlaUfE",
    title: "Pesan Hanung Bramantyo",
    subtitle: "Sutradara & Tokoh Perfilman",
    fullTitle: "Motivasi dari Sutradara Hanung Bramantyo",
    description:
      "Kekuatan praktik kerja nyata dan kemandirian berkarya siswa SMK Negeri 3 Yogyakarta.",
    poster: "/media/school/hanung.webp",
  },
];

export default function VideoTheater() {
  const { videos, activeVideoId } = useCMS();

  const videoList: GalleryVideoItem[] = videos.length
    ? videos.map((video, index) => {
        const fallback =
          DEFAULT_VIDEO_LIST[index % DEFAULT_VIDEO_LIST.length] ||
          DEFAULT_VIDEO_LIST[0];
        const normalizedId =
          video.id === "1paxlaUfE" ? "-_1paxlaUfE" : video.id;
        return {
          id: normalizedId,
          title: video.title,
          subtitle: video.subtitle,
          fullTitle: video.title,
          description: video.description,
          poster: (video as any).poster || fallback.poster,
        };
      })
    : DEFAULT_VIDEO_LIST;

  const normalizedActive =
    activeVideoId === "1paxlaUfE" ? "-_1paxlaUfE" : activeVideoId;

  const [activeVideoKey, setActiveVideoKey] = useState(
    normalizedActive || videoList[0].id
  );
  const [isLoadedEmbed, setIsLoadedEmbed] = useState(false);

  const carouselRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (normalizedActive) {
      setActiveVideoKey(normalizedActive);
    }
  }, [normalizedActive]);

  const activeVid =
    videoList.find((video) => video.id === activeVideoKey) || videoList[0];

  const handleSelectVideo = (id: string) => {
    setActiveVideoKey(id);
    setIsLoadedEmbed(true);
    if (typeof window !== "undefined" && window.innerWidth < 1024) {
      stageRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  };

  const scrollCarousel = (direction: -1 | 1) => {
    if (!carouselRef.current) return;
    const step = 340 * direction;
    carouselRef.current.scrollBy({ left: step, behavior: "smooth" });
  };

  return (
    <section
      id="video-theater"
      aria-labelledby="video-gallery-heading"
      className="bg-[var(--surface)] py-[var(--section-py)] border-t-[0.5px] border-[var(--hairline)] w-full max-w-full"
    >
      <div className="max-w-[1200px] mx-auto px-5 sm:px-6 w-full">
        {/* Centered Header */}
        <div className="max-w-[64ch] mx-auto text-center mb-6 sm:mb-14 reveal-up">
          <span className="text-[13px] sm:text-[15px] font-semibold text-[var(--brand-ink)] block mb-1.5 sm:mb-2">
            Galeri Video
          </span>
          <h2
            id="video-gallery-heading"
            className="font-semibold text-[clamp(28px,4.5vw,56px)] leading-[1.08] tracking-[-0.025em] text-[var(--text)]"
          >
            Cerita dari bengkel dan lapangan.
          </h2>
          <p className="mt-2.5 sm:mt-4 text-[15px] sm:text-[17px] leading-[1.45] sm:leading-[1.47] text-[var(--text-secondary)]">
            Dokumentasi kegiatan praktik kejuruan, pembinaan ketarunaan, dan pesan tokoh untuk SMK Negeri 3 Yogyakarta.
          </p>
        </div>

        {/* Featured 16:9 Stage (Click-to-Load Privacy-Enhanced YouTube Facade) */}
        <div ref={stageRef} className="max-w-[1040px] mx-auto reveal-scale delay-1">
          <div className="relative w-full aspect-video rounded-[20px] sm:rounded-[28px] overflow-hidden bg-[var(--bg-alt)] shadow-[var(--shadow-card)] hairline-border">
            {isLoadedEmbed ? (
              <iframe
                key={activeVid.id}
                src={`https://www.youtube-nocookie.com/embed/${activeVid.id}?autoplay=1&playsinline=1&rel=0`}
                title={activeVid.fullTitle}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                referrerPolicy="strict-origin-when-cross-origin"
                allowFullScreen
                className="w-full h-full border-0"
              />
            ) : (
              <button
                type="button"
                onClick={() => setIsLoadedEmbed(true)}
                aria-label={`Putar video: ${activeVid.fullTitle}`}
                className="group relative w-full h-full block text-left"
              >
                <img
                  src={activeVid.poster}
                  alt={activeVid.fullTitle}
                  width={1040}
                  height={585}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover transition-transform duration-500 ease-apple group-hover:scale-[1.02]"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-black/15 group-hover:bg-black/10 transition-colors duration-200"
                />
                <span
                  aria-hidden="true"
                  className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-14 h-14 sm:w-[72px] sm:h-[72px] rounded-full liquid-glass shadow-[var(--shadow-float)] flex items-center justify-center text-[var(--text)] transition-transform duration-200 ease-apple group-hover:scale-105 group-active:scale-95"
                >
                  <Play className="w-5 h-5 sm:w-7 sm:h-7 fill-current ml-0.5" strokeWidth={1.5} />
                </span>
              </button>
            )}
          </div>

          {/* Active Video Title, Subtitle & YouTube Link Below Player */}
          <div className="mt-4 sm:mt-6 flex flex-col sm:flex-row sm:items-end justify-between gap-2.5 sm:gap-4">
            <div className="max-w-[64ch]">
              <h3 className="font-semibold text-[19px] sm:text-[28px] leading-[1.2] tracking-[-0.02em] text-[var(--text)]">
                {activeVid.fullTitle}
              </h3>
              <p className="mt-1 sm:mt-1.5 text-[14px] sm:text-[15px] text-[var(--text-secondary)] leading-[1.45] sm:leading-[1.47]">
                {activeVid.subtitle} · {activeVid.description}
              </p>
            </div>

            <a
              href={`https://www.youtube.com/watch?v=${activeVid.id}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 min-h-[46px] sm:min-h-[44px] py-2 text-[14px] font-semibold text-[var(--brand-ink)] hover:text-[var(--brand-ink-hover)] hover:underline underline-offset-4 shrink-0"
            >
              <span>Buka di YouTube</span>
              <ExternalLink className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />
            </a>
          </div>
        </div>

        {/* Horizontal Scroll-Snap Carousel (6 Video Cards) */}
        <div className="mt-8 sm:mt-16 reveal-up delay-2">
          <div className="flex items-center justify-between mb-3 sm:mb-4">
            <span className="text-[14px] font-semibold text-[var(--text)]">
              Semua tayangan ({videoList.length})
            </span>

            <div className="hidden sm:flex items-center gap-2">
              <button
                type="button"
                onClick={() => scrollCarousel(-1)}
                aria-label="Geser daftar video ke kiri"
                className="w-11 h-11 rounded-full liquid-glass shadow-[var(--shadow-sm)] text-[var(--text)] flex items-center justify-center hover:scale-[1.04] active:scale-[0.96] transition-transform duration-200"
              >
                <ChevronLeft className="w-5 h-5" strokeWidth={1.5} aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => scrollCarousel(1)}
                aria-label="Geser daftar video ke kanan"
                className="w-11 h-11 rounded-full liquid-glass shadow-[var(--shadow-sm)] text-[var(--text)] flex items-center justify-center hover:scale-[1.04] active:scale-[0.96] transition-transform duration-200"
              >
                <ChevronRight className="w-5 h-5" strokeWidth={1.5} aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="relative">
            <div
              ref={carouselRef}
              className="flex gap-3.5 sm:gap-5 overflow-x-auto hide-scrollbar scroll-smooth snap-x snap-mandatory py-2 -mx-5 px-5 sm:mx-0 sm:px-1 sm:[mask-image:linear-gradient(to_right,transparent,black_24px,black_calc(100%-24px),transparent)]"
            >
              {videoList.map((vid) => {
                const isSelected = vid.id === activeVid.id;
                return (
                  <button
                    key={vid.id}
                    type="button"
                    aria-pressed={isSelected}
                    aria-label={`Pilih tayangan: ${vid.title}`}
                    onClick={() => handleSelectVideo(vid.id)}
                    className="group w-[72vw] max-w-[260px] sm:w-[320px] shrink-0 snap-start text-left focus:outline-none"
                  >
                    <div
                      className={`relative aspect-video w-full rounded-[20px] overflow-hidden bg-[var(--bg-alt)] transition-all duration-200 ease-apple ${
                        isSelected
                          ? "ring-2 ring-[var(--brand-ink)] ring-offset-2 ring-offset-[var(--surface)]"
                          : "hairline-border group-hover:-translate-y-0.5 group-hover:shadow-[var(--shadow-sm)]"
                      }`}
                    >
                      <img
                        src={vid.poster}
                        alt={vid.title}
                        width={320}
                        height={180}
                        loading="lazy"
                        decoding="async"
                        className="w-full h-full object-cover transition-transform duration-500 ease-apple group-hover:scale-[1.03]"
                      />
                      <span
                        aria-hidden="true"
                        className="absolute bottom-3 right-3 w-9 h-9 rounded-full bg-black/60 text-white flex items-center justify-center shadow-[var(--shadow-sm)] transition-transform duration-200 group-hover:scale-105"
                      >
                        <Play className="w-3.5 h-3.5 fill-white ml-0.5" strokeWidth={1.5} />
                      </span>
                    </div>

                    <div className="mt-3 px-0.5">
                      <h4 className="font-semibold text-[15px] leading-[1.35] text-[var(--text)] line-clamp-2 group-hover:text-[var(--brand-ink)] transition-colors">
                        {vid.title}
                      </h4>
                      <p className="mt-1 text-[13px] text-[var(--text-secondary)] line-clamp-1">
                        {vid.subtitle}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
