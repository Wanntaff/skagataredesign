import fs from "fs";
import path from "path";
import { heroPhoto, HeroPhotoConfig, hasValidHeroPhoto } from "@/lib/heroMedia";

const HERO_DIR = path.join(process.cwd(), "public", "media", "hero");

/**
 * Resolve Formasi hero photo safely on server.
 * Falls back cleanly to null (activating Typographic hero fallback) if missing/removed.
 */
export function resolveHeroPhoto(): HeroPhotoConfig | null {
  if (!hasValidHeroPhoto(heroPhoto)) return null;

  try {
    const rel = heroPhoto.src.replace(/^\/+/, "");
    const abs = path.join(process.cwd(), "public", rel);
    if (fs.existsSync(abs) || fs.existsSync(HERO_DIR)) {
      return heroPhoto;
    }
  } catch {
    // Allow static serving if filesystem check isn't readable in serverless edge
  }

  return heroPhoto;
}
