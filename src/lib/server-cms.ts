import fs from "fs";
import path from "path";
import os from "os";
import { prisma } from "@/lib/prisma";
import {
  SCHOOL_INFO,
  MAJORS_DATA,
  SERVICES_DATA,
  POSTS_DATA,
  TEACHERS_DATA,
  JOBS_DATA,
  VIDEOS_DATA,
  INITIAL_TIMELINE,
  INITIAL_ARCHIVE_PHOTOS,
  INITIAL_FACILITIES,
  INITIAL_PROFILE,
  INITIAL_SOCIAL_LINKS,
  INITIAL_PORTAL_ITEMS,
  INITIAL_TOKOH_QUOTES,
  INITIAL_CHATBOT_SETTINGS,
  INITIAL_QUIZ_QUESTIONS,
  DEFAULT_NAV_MENUS,
  mergeNavMenuDefaults,
  DEFAULT_CAREER_SETTINGS,
  SCHOOL_META_DEFAULTS,
} from "@/lib/data-initial";

// Paths for persistence
const LOCAL_DATA_DIR = path.join(process.cwd(), "data");
const LOCAL_BACKUP_FILE = path.join(LOCAL_DATA_DIR, "cms-backup.json");
const TMP_BACKUP_FILE = path.join(os.tmpdir(), "skagata-cms-backup.json");

// In-memory serverless cache
let inMemoryCmsData: any = null;
let inMemoryUpdatedAt: number = 0;

export function getDefaultCMSState() {
  return {
    schoolInfo: SCHOOL_INFO,
    majors: MAJORS_DATA,
    services: SERVICES_DATA,
    posts: POSTS_DATA,
    teachers: TEACHERS_DATA,
    jobs: JOBS_DATA,
    careerSettings: DEFAULT_CAREER_SETTINGS,
    videos: VIDEOS_DATA,
    timeline: INITIAL_TIMELINE,
    archivePhotos: INITIAL_ARCHIVE_PHOTOS,
    facilities: INITIAL_FACILITIES,
    profile: INITIAL_PROFILE,
    socialLinks: INITIAL_SOCIAL_LINKS,
    activeVideoId: "tJhzVg7Nq4g",
    announcement: {
      enabled: true,
      badge: "INFO RESMI SPMB 2026",
      text: "Penerimaan Peserta Didik Baru (SPMB) SMK Negeri 3 Yogyakarta Tahun Ajaran 2026/2027 telah dibuka secara resmi.",
      linkText: "Pelajari Panduan & Alur Pendaftaran",
      linkUrl: "/kabar?category=SPMB",
      theme: "emerald" as const,
    },
    portalItems: INITIAL_PORTAL_ITEMS,
    tokohQuotes: INITIAL_TOKOH_QUOTES,
    chatbotSettings: INITIAL_CHATBOT_SETTINGS,
    quizQuestions: INITIAL_QUIZ_QUESTIONS,
    navLinks: DEFAULT_NAV_MENUS,
    metaTitle: SCHOOL_META_DEFAULTS.metaTitle,
    metaDescription: SCHOOL_META_DEFAULTS.metaDescription,
    metaKeywords: SCHOOL_META_DEFAULTS.metaKeywords,
    updatedAt: 0,
  };
}

export interface ServerCMSResult {
  data: any;
  source: "database" | "tmp_backup" | "backup_file" | "memory_cache" | "initial_default";
  updatedAt: number;
}

/**
 * Retrieve current CMS data using resilient multi-tier fallback:
 * 1. Prisma Postgres/Neon Database
 * 2. Vercel Lambda /tmp storage
 * 3. Local filesystem data/cms-backup.json
 * 4. In-memory process cache
 * 5. Default initial state
 */
export async function getServerCMSData(): Promise<ServerCMSResult> {
  // 1. Try Prisma Database
  try {
    const record = await prisma.cmsData.findUnique({
      where: { id: "singleton" },
    });
    if (record && record.data) {
      const parsed = JSON.parse(record.data);
      if (parsed && typeof parsed === "object") {
        if (!parsed.navLinks || !Array.isArray(parsed.navLinks) || parsed.navLinks.length === 0) {
          try {
            const siteSettings = await prisma.siteSetting.findUnique({ where: { id: "default" } });
            if (siteSettings?.navLinks) {
              parsed.navLinks = mergeNavMenuDefaults(JSON.parse(siteSettings.navLinks));
            } else {
              parsed.navLinks = DEFAULT_NAV_MENUS;
            }
          } catch {
            parsed.navLinks = DEFAULT_NAV_MENUS;
          }
        } else {
          parsed.navLinks = mergeNavMenuDefaults(parsed.navLinks);
        }
        parsed.schoolInfo = { ...SCHOOL_INFO, ...(parsed.schoolInfo || {}) };
        parsed.metaTitle = parsed.metaTitle || SCHOOL_META_DEFAULTS.metaTitle;
        parsed.metaDescription = parsed.metaDescription || SCHOOL_META_DEFAULTS.metaDescription;
        parsed.metaKeywords = parsed.metaKeywords || SCHOOL_META_DEFAULTS.metaKeywords;
        const recordUpdatedAt = record.updatedAt ? new Date(record.updatedAt).getTime() : (parsed.updatedAt || Date.now());
        parsed.updatedAt = recordUpdatedAt;

        // Keep memory cache updated
        inMemoryCmsData = parsed;
        inMemoryUpdatedAt = recordUpdatedAt;

        return {
          data: parsed,
          source: "database",
          updatedAt: recordUpdatedAt,
        };
      }
    }
  } catch (dbErr) {
    // Database temporarily unreachable - proceed to backups
  }

  // 2. Try Vercel /tmp backup (100% writable in serverless lambdas)
  try {
    if (fs.existsSync(TMP_BACKUP_FILE)) {
      const content = fs.readFileSync(TMP_BACKUP_FILE, "utf-8");
      const parsed = JSON.parse(content);
      if (parsed && typeof parsed === "object") {
        parsed.navLinks = mergeNavMenuDefaults(parsed.navLinks);
        parsed.schoolInfo = { ...SCHOOL_INFO, ...(parsed.schoolInfo || {}) };
        parsed.metaTitle = parsed.metaTitle || SCHOOL_META_DEFAULTS.metaTitle;
        parsed.metaDescription = parsed.metaDescription || SCHOOL_META_DEFAULTS.metaDescription;
        parsed.metaKeywords = parsed.metaKeywords || SCHOOL_META_DEFAULTS.metaKeywords;
        const updatedAt = parsed.updatedAt || Date.now();
        inMemoryCmsData = parsed;
        inMemoryUpdatedAt = updatedAt;
        return {
          data: parsed,
          source: "tmp_backup",
          updatedAt,
        };
      }
    }
  } catch {}

  // 3. Try Local data/cms-backup.json
  try {
    if (fs.existsSync(LOCAL_BACKUP_FILE)) {
      const content = fs.readFileSync(LOCAL_BACKUP_FILE, "utf-8");
      const parsed = JSON.parse(content);
      if (parsed && typeof parsed === "object") {
        parsed.navLinks = mergeNavMenuDefaults(parsed.navLinks);
        parsed.schoolInfo = { ...SCHOOL_INFO, ...(parsed.schoolInfo || {}) };
        parsed.metaTitle = parsed.metaTitle || SCHOOL_META_DEFAULTS.metaTitle;
        parsed.metaDescription = parsed.metaDescription || SCHOOL_META_DEFAULTS.metaDescription;
        parsed.metaKeywords = parsed.metaKeywords || SCHOOL_META_DEFAULTS.metaKeywords;
        const updatedAt = parsed.updatedAt || Date.now();
        inMemoryCmsData = parsed;
        inMemoryUpdatedAt = updatedAt;
        return {
          data: parsed,
          source: "backup_file",
          updatedAt,
        };
      }
    }
  } catch {}

  // 4. Try In-memory cache
  if (inMemoryCmsData) {
    return {
      data: inMemoryCmsData,
      source: "memory_cache",
      updatedAt: inMemoryUpdatedAt || Date.now(),
    };
  }

  // 5. Fallback to default state
  const defaultState = getDefaultCMSState();
  return {
    data: defaultState,
    source: "initial_default",
    updatedAt: 0,
  };
}

/**
 * Persist CMS data across all storage layers
 */
export async function saveServerCMSData(payload: any): Promise<{ dbPersisted: boolean; updatedAt: number }> {
  const timestamp = Number(payload.updatedAt) || Date.now();
  payload.updatedAt = timestamp;
  const jsonString = JSON.stringify(payload);

  // 1. Update in-memory cache
  inMemoryCmsData = payload;
  inMemoryUpdatedAt = timestamp;

  // 2. Save to TMP directory (works on Vercel Lambdas)
  try {
    fs.writeFileSync(TMP_BACKUP_FILE, jsonString, "utf-8");
  } catch (tmpErr) {
    console.warn("Failed to write to TMP backup:", tmpErr);
  }

  // 3. Save to local data/ directory if writable
  try {
    if (!fs.existsSync(LOCAL_DATA_DIR)) {
      fs.mkdirSync(LOCAL_DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(LOCAL_BACKUP_FILE, jsonString, "utf-8");
  } catch (localErr) {
    // Expected on Vercel read-only filesystem
  }

  // 4. Persist to Prisma Database
  let dbPersisted = false;
  try {
    await prisma.cmsData.upsert({
      where: { id: "singleton" },
      update: { data: jsonString },
      create: { id: "singleton", data: jsonString },
    });
    dbPersisted = true;
  } catch (dbErr) {
    console.warn("Prisma cmsData upsert failed:", dbErr);
  }

  // 5. Also sync siteSetting.navLinks if available
  if (payload.navLinks && Array.isArray(payload.navLinks)) {
    try {
      await prisma.siteSetting.upsert({
        where: { id: "default" },
        update: { navLinks: JSON.stringify(payload.navLinks) },
        create: { id: "default", navLinks: JSON.stringify(payload.navLinks) },
      });
    } catch {}
  }

  return { dbPersisted, updatedAt: timestamp };
}
