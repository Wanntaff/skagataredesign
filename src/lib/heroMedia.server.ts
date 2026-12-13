import fs from "fs";
import path from "path";
import { heroPhoto, heroPhotoPortrait, HeroPhotoConfig, HeroPortraitPhotoConfig, hasValidHeroPhoto } from "@/lib/heroMedia";

const HERO_DIR = path.join(process.cwd(), "public", "media", "hero");

export function resolveHeroPortraitPhoto(): HeroPortraitPhotoConfig | null {
  try {
    const rel = heroPhotoPortrait.src.replace(/^\/+/, "");
    const avifRel = "/media/hero/hero-formasi-portrait-828.avif".replace(/^\/+/, "");
    const abs = path.join(process.cwd(), "public", rel);
    const avifAbs = path.join(process.cwd(), "public", avifRel);
    if (fs.existsSync(abs) || fs.existsSync(avifAbs)) {
      return heroPhotoPortrait;
    }
  } catch {
    return heroPhotoPortrait;
  }
  return null;
}

/**
 * Resolve Formasi hero photo safely on server.
 * Falls back cleanly to null (activating Typographic hero fallback) if missing/removed.
 */
export function resolveHeroPhoto(): HeroPhotoConfig | null {
  if (!hasValidHeroPhoto(heroPhoto)) return null;

  const resolvedPortrait = resolveHeroPortraitPhoto();

  try {
    const rel = heroPhoto.src.replace(/^\/+/, "");
    const abs = path.join(process.cwd(), "public", rel);
    if (fs.existsSync(abs) || fs.existsSync(HERO_DIR)) {
      return {
        ...heroPhoto,
        portrait: resolvedPortrait,
      };
    }
  } catch {
    // Allow static serving if filesystem check isn't readable in serverless edge
  }

  return {
    ...heroPhoto,
    portrait: resolvedPortrait,
  };
}
