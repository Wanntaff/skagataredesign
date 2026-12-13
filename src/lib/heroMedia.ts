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
}

/**
 * Konfigurasi utama foto Hero konsep "FORMASI" SMK Negeri 3 Yogyakarta.
 * Sumber foto: `public/media/hero/hero-a.webp` (`1918x1069` px -> dioptimalkan menjadi varian
 * 828w `79.6 KB`, 1280w `157.3 KB`, 1918w `215.8 KB`).
 * Catatan dev validator: foto asli berukuran 1918px (< 2400px), sehingga validator dev
 * mencatat `console.warn` non-blocking sebagai pengingat peningkatan foto beresolusi lebih tinggi nanti.
 */
export const heroPhoto: HeroPhotoConfig = {
  src: "/media/hero/hero-formasi-1918.webp",
  srcset:
    "/media/hero/hero-formasi-828.webp 828w, /media/hero/hero-formasi-1280.webp 1280w, /media/hero/hero-formasi-1918.webp 1918w",
  width: 1918,
  height: 1069,
  alt: "Pandangan udara barisan taruna berseragam hijau pada upacara pelantikan di lapangan SMK Negeri 3 Yogyakarta",
  focal: { x: 66, y: 56 },
  focalMobile: { x: 64, y: 58 },
  focalPush: { x: 54, y: 48 },
  caption: "Upacara pelantikan taruna angkatan II, 2024",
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

  if (Number.isFinite(photo.width) && Number.isFinite(photo.height) && photo.height > 0) {
    const ratio = photo.width / photo.height;
    if (ratio < 1.45 || ratio > 2.15) {
      console.warn(
        `[heroPhoto] Rasio aspek foto ${ratio.toFixed(2)} terlalu jauh dari proporsi editorial 16:9 (~1.78).`
      );
    }
  }
}
