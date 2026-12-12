export type HeroTileSlot = "a" | "b" | "c" | "d";

export interface HeroTileAsset {
  src: string;
  alt: string;
  width: number;
  height: number;
  focal?: string;
  srcset?: string;
}

export interface HeroClipConfig {
  src: string;
  poster: string;
  enabled: boolean;
  posterWidth?: number;
  logoFree?: boolean;
}

export interface HeroMediaConfig {
  tiles: {
    a?: HeroTileAsset;
    b?: HeroTileAsset;
    c?: HeroTileAsset;
    d?: HeroTileAsset;
  };
  clip?: HeroClipConfig;
}

/**
 * Konfigurasi foto Hero & video klip ambient beranda SMKN 3 Yogyakarta.
 * - Mode TYPOGRAPHIC aktif otomatis jika `a`, `b`, atau `c` belum diisi.
 * - Mode BENTO aktif otomatis begitu `a`, `b`, dan `c` terisi (`d` opsional).
 * - `clip.enabled` wajib tetap `false` sampai tersedia klip >=1080p yang terang,
 *   stabil, bebas logo bawaan, dan memiliki poster tajam.
 */
export const heroMedia: HeroMediaConfig = {
  tiles: {},
  clip: {
    src: "/media/school/hero-bg.mp4",
    poster: "/media/school/video-profil.webp",
    enabled: false,
    posterWidth: 480,
    logoFree: false,
  },
};

export function hasCompleteBentoTiles(config: HeroMediaConfig): boolean {
  return Boolean(config.tiles.a?.src && config.tiles.b?.src && config.tiles.c?.src);
}

/**
 * Dev-time non-blocking validator for Hero photography and ambient clip specs.
 * Never throws in any environment and runs no warnings in production.
 */
export function validateHeroMedia(config: HeroMediaConfig): void {
  if (process.env.NODE_ENV === "production") return;

  const { tiles, clip } = config;
  const hasD = Boolean(tiles.d?.src);

  const slotChecks: {
    key: HeroTileSlot;
    asset?: HeroTileAsset;
    minWidth: number;
    minRatio: number;
    maxRatio: number;
    label: string;
  }[] = [
    {
      key: "a",
      asset: tiles.a,
      minWidth: 2400,
      minRatio: 0.95,
      maxRatio: 2.1,
      label: "landscape utama (~4:3)",
    },
    {
      key: "b",
      asset: tiles.b,
      minWidth: 1600,
      minRatio: 1.1,
      maxRatio: 2.5,
      label: "landscape lebar (~5:3)",
    },
    {
      key: "c",
      asset: tiles.c,
      minWidth: 1600,
      minRatio: hasD ? 0.7 : 1.15,
      maxRatio: hasD ? 1.6 : 2.5,
      label: hasD ? "kotak/lanskap sedang" : "landscape lebar (span 8-12)",
    },
    {
      key: "d",
      asset: tiles.d,
      minWidth: 1600,
      minRatio: 0.45,
      maxRatio: 0.95,
      label: "potret vertikal (crop portrait)",
    },
  ];

  for (const check of slotChecks) {
    const asset = check.asset;
    if (!asset?.src) continue;

    if (!asset.alt || !asset.alt.trim()) {
      console.warn(`[heroMedia] Tile "${check.key}" tidak memiliki teks alt deskriptif.`);
    }

    if (!Number.isFinite(asset.width) || asset.width < check.minWidth) {
      console.warn(
        `[heroMedia] Tile "${check.key}" terlalu sempit (${asset.width}px < minimum ${check.minWidth}px).`
      );
    }

    if (Number.isFinite(asset.width) && Number.isFinite(asset.height) && asset.height > 0) {
      const ratio = asset.width / asset.height;
      if (ratio < check.minRatio || ratio > check.maxRatio) {
        console.warn(
          `[heroMedia] Tile "${check.key}" memiliki rasio aspek ${ratio.toFixed(
            2
          )} di luar rentang ideal slot (${check.label}: ${check.minRatio}–${check.maxRatio}).`
        );
      }
    }
  }

  if (clip?.enabled) {
    if (!clip.poster || (clip.posterWidth ?? 0) < 1280 || clip.logoFree === false) {
      console.warn(
        "[heroMedia] clip.enabled aktif, tetapi poster belum >=1280px atau masih memiliki logo bawaan."
      );
    }
  }
}
