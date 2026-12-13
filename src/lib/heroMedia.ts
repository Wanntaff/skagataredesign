export type HeroSilhouetteMode = "cutout" | "card";

export interface HeroMotionConfig {
  intro: boolean;
  scrollStory: boolean;
  reveal: "cutout-exit" | "hold";
  push: number;
  runway: string;
  cover: boolean;
  odometer: boolean;
}

export interface HeroMobileMotionConfig {
  intro: boolean;
  cover: boolean;
  push: number;
  odometer: boolean;
}

export interface HeroPortraitPhotoConfig {
  src: string;
  srcset: string;
  avifSrcset?: string;
  width: number;
  height: number;
  /** Intrinsic optical crop width before responsive AVIF/WebP encoding */
  opticalWidth?: number;
  alt: string;
  focal: { x: number; y: number };
  focalPush: { x: number; y: number };
  motion: HeroMobileMotionConfig;
}

export interface HeroClipConfig {
  src: string;
  poster: string;
  width: number;
  height: number;
  enabled: boolean;
}

export interface HeroPhotoConfig {
  src: string;
  srcset?: string;
  width: number;
  height: number;
  alt: string;
  focal: { x: number; y: number };
  focalMobile?: { x: number; y: number };
  focalPush: { x: number; y: number };
  caption?: string;
  credit?: string;
  silhouette?: HeroSilhouetteMode;
  intro?: boolean;
  scrollScale?: boolean;
  motion: HeroMotionConfig;
  portrait?: HeroPortraitPhotoConfig | null;
  clip?: HeroClipConfig | null;
}

/**
 * Konfigurasi utama media Hero konsep "FORMASI" SMK Negeri 3 Yogyakarta.
 * Video ambient 9,7 detik terkompresi (`1280x720`, silent H.264 `faststart`, ~2,24 MB)
 * dipasangkan dengan poster Frame-0 AVIF/WebP untuk LCP instan tanpa flicker.
 */
export const heroMobileMotion: HeroMobileMotionConfig = {
  intro: true,
  cover: true,
  push: 1.1,
  odometer: true,
};

export const heroPhotoPortrait: HeroPortraitPhotoConfig = {
  src: "/media/hero/hero-video-poster-portrait-828.webp",
  srcset:
    "/media/hero/hero-video-poster-portrait-640.webp 640w, /media/hero/hero-video-poster-portrait-828.webp 828w, /media/hero/hero-video-poster-portrait-1080.webp 1080w",
  avifSrcset:
    "/media/hero/hero-video-poster-portrait-640.avif 640w, /media/hero/hero-video-poster-portrait-828.avif 828w, /media/hero/hero-video-poster-portrait-1080.avif 1080w",
  width: 828,
  height: 1035,
  opticalWidth: 576,
  alt: "Cuplikan udara lingkungan kampus, gerbang utama, dan kegiatan taruna SMK Negeri 3 Yogyakarta",
  focal: { x: 50, y: 45 },
  focalPush: { x: 50, y: 46 },
  motion: heroMobileMotion,
};

export const heroPhoto: HeroPhotoConfig = {
  src: "/media/hero/hero-video-poster-1280.webp",
  srcset:
    "/media/hero/hero-video-poster-828.webp 828w, /media/hero/hero-video-poster-1280.webp 1280w",
  width: 1280,
  height: 720,
  alt: "Cuplikan udara lingkungan kampus, gerbang utama, dan kegiatan taruna SMK Negeri 3 Yogyakarta",
  focal: { x: 50, y: 45 },
  focalMobile: { x: 50, y: 45 },
  focalPush: { x: 50, y: 46 },
  caption: "Cuplikan video profil SMK Negeri 3 Yogyakarta",
  silhouette: "cutout",
  intro: false,
  scrollScale: true,
  motion: {
    intro: true,
    scrollStory: true,
    reveal: "cutout-exit",
    push: 1.16,
    runway: "80svh",
    cover: true,
    odometer: true,
  },
  portrait: heroPhotoPortrait,
  clip: {
    src: "/media/hero/hero-profil-ambient.mp4",
    poster: "/media/hero/hero-video-poster-1280.webp",
    width: 1280,
    height: 720,
    enabled: true,
  },
};

export function hasValidHeroPhoto(photo?: HeroPhotoConfig | null): photo is HeroPhotoConfig {
  return Boolean(
    photo &&
      typeof photo.src === "string" &&
      photo.src.trim().length > 0 &&
      typeof photo.alt === "string" &&
      photo.alt.trim().length > 0 &&
      Number.isFinite(photo.width) &&
      photo.width > 0 &&
      Number.isFinite(photo.height) &&
      photo.height > 0
  );
}

/**
 * Dev-time non-blocking validator for Hero Formasi photography specs.
 * Never throws in any environment and produces zero output in production.
 */
export function validateHeroPhoto(photo?: HeroPhotoConfig | null): void {
  if (process.env.NODE_ENV === "production") return;

  if (!photo || !photo.src) {
    console.warn("[heroPhoto] Konfigurasi heroPhoto kosong; Hero otomatis jatuh ke Mode Typographic.");
    return;
  }

  if (!photo.alt || !photo.alt.trim()) {
    console.warn("[heroPhoto] Properti alt deskriptif wajib diisi.");
  }

  if (!Number.isFinite(photo.width) || photo.width < 2400) {
    console.warn(
      `[heroPhoto] Lebar foto (${photo.width}px) berada di bawah rekomendasi minimum 2400px.`
    );
  }

  if (photo.portrait) {
    const srcW = photo.portrait.opticalWidth ?? photo.portrait.width;
    if (srcW < 1080) {
      console.warn(
        `[heroPhotoPortrait] Crop potret saat ini bersumber dari area optik ${srcW}px (master ${photo.width}x${photo.height}px, frame video drone); disarankan pengganti potret native >= 1080x1350px saat aset baru tersedia.`
      );
    }
  } else {
    console.warn(
      "[heroPhotoPortrait] Aset potret 4:5 tidak ditemukan; Hero < 600px otomatis fallback ke foto lanskap dengan object-position terhitung."
    );
  }

  if (Number.isFinite(photo.width) && Number.isFinite(photo.height) && photo.height > 0) {
    const ratio = photo.width / photo.height;
    if (ratio < 1.45 || ratio > 2.15) {
      console.warn(
        `[heroPhoto] Rasio aspek foto ${ratio.toFixed(2)} terlalu jauh dari proporsi editorial 16:9 (~1.78).`
      );
    }
  }
}
