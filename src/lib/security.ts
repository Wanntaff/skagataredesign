import fs from "fs";
import path from "path";
import os from "os";
import { prisma } from "./prisma";
import { addEdgeBlockedIp, removeEdgeBlockedIp, clearEdgeBlockedIps } from "./security-edge";
import { cleanIpAddress, analyzeSmartIp, SmartIpInfo } from "./ip-detector";

export interface BlockedIpRecord {
  id: string;
  ip: string;
  reason: string;
  blockedBy: string;
  createdAt: string;
}

export interface VisitorRecord {
  id: string;
  ip: string;
  path: string;
  userAgent: string;
  referer: string;
  device: string;
  browser: string;
  requestCount: number;
  isBlocked: boolean;
  isSuspicious: boolean;
  suspiciousReason?: string;
  threatScore?: number;
  threatLevel?: string;
  networkType?: string;
  createdAt: string;
}

export interface SecurityStats {
  totalVisits: number;
  uniqueIps: number;
  blockedIpsCount: number;
  suspiciousCount: number;
  ddosBlockedCount: number;
}

// In-memory caching for ultra-fast checks
const blockedIpsCache = new Set<string>();
let isInitialized = false;

// Rate limiting sliding window tracker: Map<ip, timestamp[]>
const rateLimitMap = new Map<string, number[]>();

// Persistent File Storage paths (Local Data directory + Vercel /tmp directory fallback)
const LOCAL_DATA_DIR = path.join(process.cwd(), "data");
const LOCAL_FILE = path.join(LOCAL_DATA_DIR, "security-store.json");
const TMP_FILE = path.join(os.tmpdir(), "skagata-security-store.json");

interface SecurityStoreFile {
  blockedIps: BlockedIpRecord[];
  customVisitors: VisitorRecord[];
  ddosBlockedCount: number;
}

function getStoreFilePath(): string {
  // If running on Vercel (process.cwd() is read-only), prefer /tmp
  if (process.env.VERCEL) {
    return TMP_FILE;
  }
  return LOCAL_FILE;
}

function ensureDataStore(): SecurityStoreFile {
  // Try reading from active store file
  const pathsToTry = [getStoreFilePath(), TMP_FILE, LOCAL_FILE];
  for (const filePath of pathsToTry) {
    try {
      if (fs.existsSync(filePath)) {
        const content = fs.readFileSync(filePath, "utf-8");
        const parsed = JSON.parse(content);
        if (parsed && Array.isArray(parsed.blockedIps)) {
          return parsed;
        }
      }
    } catch {}
  }

  // Clean empty initial store - no mock data!
  const initialStore: SecurityStoreFile = {
    blockedIps: [],
    customVisitors: [],
    ddosBlockedCount: 0,
  };

  saveSecurityStore(initialStore);
  return initialStore;
}

function saveSecurityStore(data: SecurityStoreFile) {
  const jsonStr = JSON.stringify(data, null, 2);

  // 1. Try saving to TMP (works 100% on Vercel and Windows)
  try {
    fs.writeFileSync(TMP_FILE, jsonStr, "utf-8");
  } catch {}

  // 2. Try saving to local data dir if writable
  try {
    if (!fs.existsSync(LOCAL_DATA_DIR)) {
      fs.mkdirSync(LOCAL_DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(LOCAL_FILE, jsonStr, "utf-8");
  } catch {}
}

// Initialize cache from disk and database
export function initSecurityCache() {
  if (isInitialized) return;
  const store = ensureDataStore();
  blockedIpsCache.clear();
  store.blockedIps.forEach((b) => {
    blockedIpsCache.add(cleanIpAddress(b.ip));
    addEdgeBlockedIp(cleanIpAddress(b.ip));
  });
  isInitialized = true;
}

/**
 * Check if an IP is currently blocked
 */
export function isIpBlocked(ip: string): boolean {
  initSecurityCache();
  if (!ip) return false;
  const clean = cleanIpAddress(ip);

  // If in memory cache, blocked!
  if (blockedIpsCache.has(clean)) {
    return true;
  }

  // Also check fresh store in case written by another handler
  const store = ensureDataStore();
  const found = store.blockedIps.some((b) => cleanIpAddress(b.ip) === clean);
  if (found) {
    blockedIpsCache.add(clean);
    return true;
  }

  return false;
}

/**
 * Block an IP address (Supports ANY IP including testing local IPs)
 */
export async function blockIp(
  ip: string,
  reason: string = "Aktivitas mencurigakan",
  blockedBy: string = "Administrator"
): Promise<boolean> {
  const clean = cleanIpAddress(ip);
  if (!clean) return false;

  initSecurityCache();
  blockedIpsCache.add(clean);
  addEdgeBlockedIp(clean);

  const store = ensureDataStore();
  const existingIdx = store.blockedIps.findIndex((b) => cleanIpAddress(b.ip) === clean);
  const newRecord: BlockedIpRecord = {
    id: `block-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    ip: clean,
    reason: reason || "Diblokir oleh Administrator",
    blockedBy: blockedBy || "Admin Dashboard",
    createdAt: new Date().toISOString(),
  };

  if (existingIdx >= 0) {
    store.blockedIps[existingIdx] = newRecord;
  } else {
    store.blockedIps.unshift(newRecord);
  }
  saveSecurityStore(store);

  // Also sync into Prisma CmsData & BlockedIp if database available
  try {
    const cms = await prisma.cmsData.findUnique({ where: { id: "singleton" } });
    if (cms && cms.data) {
      const parsed = JSON.parse(cms.data);
      parsed.blockedIps = store.blockedIps;
      await prisma.cmsData.update({
        where: { id: "singleton" },
        data: { data: JSON.stringify(parsed) },
      });
    }
  } catch {}

  try {
    await prisma.blockedIp.upsert({
      where: { ip: clean },
      update: { reason: newRecord.reason, blockedBy: newRecord.blockedBy },
      create: { ip: clean, reason: newRecord.reason, blockedBy: newRecord.blockedBy },
    });
  } catch {}

  return true;
}

/**
 * Unblock an IP address
 */
export async function unblockIp(ip: string): Promise<boolean> {
  const clean = cleanIpAddress(ip);
  initSecurityCache();
  blockedIpsCache.delete(clean);
  removeEdgeBlockedIp(clean);

  const store = ensureDataStore();
  store.blockedIps = store.blockedIps.filter((b) => cleanIpAddress(b.ip) !== clean);
  saveSecurityStore(store);

  // Sync with Prisma CmsData & BlockedIp
  try {
    const cms = await prisma.cmsData.findUnique({ where: { id: "singleton" } });
    if (cms && cms.data) {
      const parsed = JSON.parse(cms.data);
      parsed.blockedIps = store.blockedIps;
      await prisma.cmsData.update({
        where: { id: "singleton" },
        data: { data: JSON.stringify(parsed) },
      });
    }
  } catch {}

  try {
    await prisma.blockedIp.delete({ where: { ip: clean } });
  } catch {}

  return true;
}

/**
 * Unblock ALL IP addresses and clear blocked history from DB, files, and edge runtime
 */
export async function unblockAllIps(): Promise<boolean> {
  initSecurityCache();
  blockedIpsCache.clear();
  clearEdgeBlockedIps();

  const store = ensureDataStore();
  store.blockedIps = [];
  saveSecurityStore(store);

  // Sync with Prisma CmsData & BlockedIp
  try {
    const cms = await prisma.cmsData.findUnique({ where: { id: "singleton" } });
    if (cms && cms.data) {
      const parsed = JSON.parse(cms.data);
      parsed.blockedIps = [];
      await prisma.cmsData.update({
        where: { id: "singleton" },
        data: { data: JSON.stringify(parsed) },
      });
    }
  } catch {}

  try {
    await prisma.blockedIp.deleteMany({});
  } catch {}

  return true;
}

/**
 * Get all blocked IPs
 */
export async function getBlockedIps(): Promise<BlockedIpRecord[]> {
  initSecurityCache();
  const store = ensureDataStore();

  // Try reading from CmsData snapshot if DB connected
  try {
    const cms = await prisma.cmsData.findUnique({ where: { id: "singleton" } });
    if (cms && cms.data) {
      const parsed = JSON.parse(cms.data);
      if (Array.isArray(parsed.blockedIps) && parsed.blockedIps.length > 0) {
        parsed.blockedIps.forEach((b: BlockedIpRecord) => {
          const clean = cleanIpAddress(b.ip);
          blockedIpsCache.add(clean);
          if (!store.blockedIps.some((s) => cleanIpAddress(s.ip) === clean)) {
            store.blockedIps.push(b);
          }
        });
      }
    }
  } catch {}

  // Try reading from BlockedIp table
  try {
    const dbBlocked = await prisma.blockedIp.findMany({
      orderBy: { createdAt: "desc" },
    });
    if (dbBlocked && dbBlocked.length > 0) {
      dbBlocked.forEach((b) => {
        const clean = cleanIpAddress(b.ip);
        blockedIpsCache.add(clean);
        if (!store.blockedIps.some((s) => cleanIpAddress(s.ip) === clean)) {
          store.blockedIps.push({
            id: b.id,
            ip: clean,
            reason: b.reason || "Manual Block",
            blockedBy: b.blockedBy,
            createdAt: b.createdAt.toISOString(),
          });
        }
      });
    }
  } catch {}

  return store.blockedIps;
}

/**
 * Anti-DDoS Sliding Window Rate Limiter
 */
export function checkRateLimit(ip: string): { allowed: boolean; remaining: number; retryAfter?: number } {
  const cleanIp = cleanIpAddress(ip);
  const now = Date.now();
  const windowMs = 10_000; // 10 seconds
  const maxRequests = 60;

  const timestamps = rateLimitMap.get(cleanIp) || [];
  const recent = timestamps.filter((t) => now - t < windowMs);
  recent.push(now);
  rateLimitMap.set(cleanIp, recent);

  if (rateLimitMap.size > 2000) {
    rateLimitMap.forEach((times, key) => {
      if (times.length === 0 || now - times[times.length - 1] > 60_000) {
        rateLimitMap.delete(key);
      }
    });
  }

  if (recent.length > maxRequests) {
    return { allowed: false, remaining: 0, retryAfter: 30 };
  }

  return { allowed: true, remaining: maxRequests - recent.length };
}

/**
 * Cyber threat payload scanner
 */
export function scanMaliciousPayload(url: string, userAgent: string = ""): { isAttack: boolean; type?: string; detail?: string } {
  const analysis = analyzeSmartIp("127.0.0.1", url, userAgent);
  if (analysis.threatScore >= 70) {
    return {
      isAttack: true,
      type: analysis.threatReasons[0] || "Cyber Attack Payload",
      detail: analysis.threatReasons.join("; "),
    };
  }
  return { isAttack: false };
}

/**
 * Log a real visitor request with Smart Profiling
 */
export async function logVisitorRequest(data: {
  ip: string;
  path: string;
  userAgent?: string;
  referer?: string;
  device?: string;
  browser?: string;
  isSuspicious?: boolean;
  suspiciousReason?: string;
}): Promise<void> {
  initSecurityCache();
  const cleanIp = cleanIpAddress(data.ip);
  const store = ensureDataStore();
  const blocked = isIpBlocked(cleanIp);

  // Smart IP Profiling
  const smartAnalysis = analyzeSmartIp(cleanIp, data.path, data.userAgent || "");
  const isSuspicious = Boolean(data.isSuspicious || smartAnalysis.threatScore >= 50);
  const suspiciousReason =
    data.suspiciousReason ||
    (smartAnalysis.threatReasons.length > 0 ? smartAnalysis.threatReasons.join(", ") : undefined);

  const newLog: VisitorRecord = {
    id: `vis-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    ip: cleanIp,
    path: data.path.slice(0, 180),
    userAgent: (data.userAgent || "").slice(0, 250),
    referer: (data.referer || "").slice(0, 180),
    device: data.device || (smartAnalysis.clientCategory === "Bot Crawler" ? "bot" : "desktop"),
    browser: data.browser || (smartAnalysis.clientCategory === "Automated Scanner" ? "Security Scanner" : "Chrome"),
    requestCount: 1,
    isBlocked: blocked,
    isSuspicious,
    suspiciousReason,
    threatScore: smartAnalysis.threatScore,
    threatLevel: smartAnalysis.threatLevel,
    networkType: smartAnalysis.networkType,
    createdAt: new Date().toISOString(),
  };

  store.customVisitors.unshift(newLog);
  // Keep maximum 500 recent real visitors
  if (store.customVisitors.length > 500) {
    store.customVisitors = store.customVisitors.slice(0, 500);
  }
  saveSecurityStore(store);

  // Save to Prisma VisitorLog
  try {
    await prisma.visitorLog.create({
      data: {
        ip: cleanIp,
        path: data.path,
        userAgent: data.userAgent?.slice(0, 500) || "",
        referer: data.referer?.slice(0, 500) || "",
        device: data.device || "desktop",
        browser: data.browser || "Chrome",
      },
    });
  } catch {}
}

/**
 * Get all visitor records and security stats (Clean real data only)
 */
export async function getVisitorRecords(
  filter: "all" | "blocked" | "suspicious" | "normal" = "all",
  query: string = ""
): Promise<{
  visitors: VisitorRecord[];
  blockedIps: BlockedIpRecord[];
  stats: SecurityStats;
}> {
  initSecurityCache();
  const store = ensureDataStore();
  const blockedIpsList = await getBlockedIps();
  let visitors: VisitorRecord[] = [...store.customVisitors];

  // Augment from Prisma VisitorLog
  try {
    const dbLogs = await prisma.visitorLog.findMany({
      orderBy: { createdAt: "desc" },
      take: 150,
    });
    if (dbLogs && dbLogs.length > 0) {
      const dbRecords: VisitorRecord[] = dbLogs.map((l) => ({
        id: l.id,
        ip: cleanIpAddress(l.ip),
        path: l.path,
        userAgent: l.userAgent || "",
        referer: l.referer || "",
        device: l.device || "desktop",
        browser: l.browser || "Chrome",
        requestCount: 1,
        isBlocked: isIpBlocked(l.ip),
        isSuspicious: false,
        createdAt: l.createdAt.toISOString(),
      }));

      const seen = new Set(visitors.map((v) => v.id));
      dbRecords.forEach((r) => {
        if (!seen.has(r.id)) {
          visitors.push(r);
          seen.add(r.id);
        }
      });
      visitors.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    }
  } catch {}

  // Apply filters
  let filtered = visitors;
  if (filter === "blocked") {
    filtered = visitors.filter((v) => v.isBlocked || isIpBlocked(v.ip));
  } else if (filter === "suspicious") {
    filtered = visitors.filter((v) => v.isSuspicious);
  } else if (filter === "normal") {
    filtered = visitors.filter((v) => !v.isSuspicious && !v.isBlocked && !isIpBlocked(v.ip));
  }

  if (query.trim()) {
    const q = query.toLowerCase().trim();
    filtered = filtered.filter(
      (v) =>
        v.ip.toLowerCase().includes(q) ||
        v.path.toLowerCase().includes(q) ||
        v.browser.toLowerCase().includes(q) ||
        v.device.toLowerCase().includes(q)
    );
  }

  // Sync blocked status for each item
  filtered = filtered.map((v) => ({
    ...v,
    isBlocked: isIpBlocked(v.ip),
  }));

  const uniqueIps = new Set(visitors.map((v) => v.ip)).size;
  const suspiciousCount = visitors.filter((v) => v.isSuspicious).length;

  const stats: SecurityStats = {
    totalVisits: visitors.length,
    uniqueIps,
    blockedIpsCount: blockedIpsList.length,
    suspiciousCount,
    ddosBlockedCount: store.ddosBlockedCount || 0,
  };

  return {
    visitors: filtered,
    blockedIps: blockedIpsList,
    stats,
  };
}

/**
 * Clear all visitor logs
 */
export async function clearAllVisitorLogs(): Promise<boolean> {
  const store = ensureDataStore();
  store.customVisitors = [];
  saveSecurityStore(store);

  try {
    await prisma.visitorLog.deleteMany({});
  } catch {}

  return true;
}

/**
 * Delete a specific visitor record
 */
export async function deleteVisitorRecord(id: string): Promise<boolean> {
  const store = ensureDataStore();
  store.customVisitors = store.customVisitors.filter((v) => v.id !== id);
  saveSecurityStore(store);

  try {
    await prisma.visitorLog.delete({ where: { id } });
  } catch {}

  return true;
}
