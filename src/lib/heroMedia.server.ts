import fs from "fs";
import path from "path";
import {
  heroMedia,
  HeroMediaConfig,
  HeroTileAsset,
  HeroTileSlot,
} from "@/lib/heroMedia";

const HERO_DIR = path.join(process.cwd(), "public", "media", "hero");

const SLOT_CANDIDATE_PREFIXES: Record<HeroTileSlot, string[]> = {
  a: ["hero-a", "a", "tile-a"],
  b: ["hero-b", "b", "tile-b"],
  c: ["hero-c", "c", "tile-c"],
  d: ["hero-d", "d", "tile-d"],
};

const SLOT_DEFAULT_ALT: Record<HeroTileSlot, string> = {
  a: "Suasana praktik kejuruan dan aktivitas taruna SMK Negeri 3 Yogyakarta",
  b: "Kegiatan bengkel kejuruan SMK Negeri 3 Yogyakarta",
  c: "Pembelajaran kolaboratif siswa SMK Negeri 3 Yogyakarta",
  d: "Potret taruna SMK Negeri 3 Yogyakarta",
};

const SLOT_DEFAULT_DIMS: Record<HeroTileSlot, { width: number; height: number }> = {
  a: { width: 2400, height: 1800 },
  b: { width: 1600, height: 1000 },
  c: { width: 1600, height: 1200 },
  d: { width: 1600, height: 2200 },
};

const ALLOWED_EXTS = [".avif", ".webp", ".jpg", ".jpeg", ".png"];

function readImageDimensions(
  filePath: string,
  fallback: { width: number; height: number }
): { width: number; height: number } {
  try {
    const buf = fs.readFileSync(filePath);
    // PNG
    if (buf.length > 24 && buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) {
      return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
    }
    // WebP
    if (buf.length > 30 && buf.toString("ascii", 0, 4) === "RIFF" && buf.toString("ascii", 8, 12) === "WEBP") {
      const chunk = buf.toString("ascii", 12, 16);
      if (chunk === "VP8X") {
        return { width: 1 + buf.readUIntLE(24, 3), height: 1 + buf.readUIntLE(27, 3) };
      }
      if (chunk === "VP8 ") {
        return {
          width: buf.readUInt16LE(26) & 0x3fff,
          height: buf.readUInt16LE(28) & 0x3fff,
        };
      }
      if (chunk === "VP8L") {
        const b = buf.readUInt32LE(21);
        return { width: (b & 0x3fff) + 1, height: ((b >> 14) & 0x3fff) + 1 };
      }
    }
    // JPEG SOF markers
    if (buf.length > 4 && buf[0] === 0xff && buf[1] === 0xd8) {
      let offset = 2;
      while (offset + 9 < buf.length) {
        if (buf[offset] !== 0xff) break;
        const marker = buf[offset + 1];
        if (marker === 0xd9 || marker === 0xda) break;
        const isSof =
          marker >= 0xc0 &&
          marker <= 0xcf &&
          marker !== 0xc4 &&
          marker !== 0xc8 &&
          marker !== 0xcc;
        if (isSof) {
          return {
            height: buf.readUInt16BE(offset + 5),
            width: buf.readUInt16BE(offset + 7),
          };
        }
        const len = buf.readUInt16BE(offset + 2);
        if (len < 2) break;
        offset += 2 + len;
      }
    }
  } catch {
    // ignore read failure and return fallback dimensions
  }
  return fallback;
}

function findAutoTile(files: string[], slot: HeroTileSlot): HeroTileAsset | undefined {
  const prefixes = SLOT_CANDIDATE_PREFIXES[slot];
  for (const prefix of prefixes) {
    for (const ext of ALLOWED_EXTS) {
      const match = files.find((f) => f.toLowerCase() === `${prefix}${ext}`);
      if (match) {
        const dims = readImageDimensions(path.join(HERO_DIR, match), SLOT_DEFAULT_DIMS[slot]);
        return {
          src: `/media/hero/${match}`,
          alt: SLOT_DEFAULT_ALT[slot],
          width: dims.width,
          height: dims.height,
          focal: slot === "d" ? "50% 25%" : "50% 45%",
        };
      }
    }
  }
  return undefined;
}

/**
 * Resolve Hero media configuration by combining explicit settings in `heroMedia.ts`
 * with any photo files placed in `public/media/hero/` (`hero-a.*`, `hero-b.*`, `hero-c.*`, `hero-d.*`).
 */
export function resolveHeroMedia(): HeroMediaConfig {
  let files: string[] = [];
  try {
    if (fs.existsSync(HERO_DIR)) {
      files = fs.readdirSync(HERO_DIR);
    }
  } catch {
    files = [];
  }

  return {
    ...heroMedia,
    tiles: {
      a: heroMedia.tiles.a || findAutoTile(files, "a"),
      b: heroMedia.tiles.b || findAutoTile(files, "b"),
      c: heroMedia.tiles.c || findAutoTile(files, "c"),
      d: heroMedia.tiles.d || findAutoTile(files, "d"),
    },
  };
}
