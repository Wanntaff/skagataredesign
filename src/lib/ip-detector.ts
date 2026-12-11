// Smart Real IP & Threat Intelligence Engine (Edge & Node Compatible)

export interface SmartIpInfo {
  ip: string;
  isIpv6: boolean;
  isLocal: boolean;
  networkType: "Localhost" | "LAN" | "Public Internet" | "Cloudflare Proxy";
  threatScore: number; // 0 - 100
  threatLevel: "Aman" | "Rendah" | "Sedang" | "Tinggi" | "Kritis";
  threatReasons: string[];
  clientCategory: "Browser Manusia" | "Bot Crawler" | "Automated Scanner" | "Unknown";
}

/**
 * Smart IP Extractor: Extracts the cleanest, most authentic client IP
 */
export function extractSmartIp(headers: Headers | Record<string, string | string[] | undefined>): string {
  const getHeader = (key: string): string | null => {
    if (typeof (headers as any).get === "function") {
      return (headers as Headers).get(key);
    }
    const val = (headers as Record<string, string | string[] | undefined>)[key];
    if (Array.isArray(val)) return val[0] || null;
    return val || null;
  };

  // Prioritas header dari edge proxy & CDN terpercaya
  const rawIp =
    getHeader("cf-connecting-ip") ||
    getHeader("x-real-ip") ||
    getHeader("true-client-ip") ||
    getHeader("x-client-ip") ||
    getHeader("x-forwarded-for")?.split(",")[0]?.trim() ||
    "127.0.0.1";

  return cleanIpAddress(rawIp);
}

/**
 * Normalizes and strips ports or IPv6 IPv4-mapping prefixes
 */
export function cleanIpAddress(raw: string): string {
  if (!raw) return "127.0.0.1";
  let ip = raw.trim();

  // Strip IPv4-mapped IPv6 (::ffff:192.168.1.1)
  if (ip.startsWith("::ffff:")) {
    ip = ip.slice(7);
  }

  // Strip port if IPv4 with port (e.g., 192.168.1.1:54321)
  if (ip.includes(":") && !ip.includes("::")) {
    const parts = ip.split(":");
    if (parts.length === 2 && !isNaN(Number(parts[1]))) {
      ip = parts[0];
    }
  }

  return ip;
}

/**
 * Smart IP Profiler: Calculates Threat Score, Network Type, and Client Classification
 */
export function analyzeSmartIp(
  ip: string,
  url: string = "",
  userAgent: string = ""
): SmartIpInfo {
  const cleanIp = cleanIpAddress(ip);
  const isIpv6 = cleanIp.includes("::");
  const isLocal =
    cleanIp === "127.0.0.1" ||
    cleanIp === "::1" ||
    cleanIp === "localhost" ||
    cleanIp.startsWith("192.168.") ||
    cleanIp.startsWith("10.") ||
    cleanIp.startsWith("172.16.");

  let networkType: SmartIpInfo["networkType"] = "Public Internet";
  if (cleanIp === "127.0.0.1" || cleanIp === "::1" || cleanIp === "localhost") {
    networkType = "Localhost";
  } else if (cleanIp.startsWith("192.168.") || cleanIp.startsWith("10.") || cleanIp.startsWith("172.16.")) {
    networkType = "LAN";
  }

  let threatScore = 0;
  const threatReasons: string[] = [];

  const ua = userAgent.toLowerCase();
  const lowerUrl = url.toLowerCase();

  // 1. User-Agent Analysis
  let clientCategory: SmartIpInfo["clientCategory"] = "Browser Manusia";
  const scannerUAs = ["sqlmap", "nikto", "nmap", "masscan", "gobuster", "dirbuster", "wpscan", "zgrab"];
  const scriptUAs = ["python-requests", "curl", "wget", "postman", "go-http-client", "aiohttp", "urllib"];
  const crawlerUAs = ["googlebot", "bingbot", "yandex", "duckduckbot", "baiduspider"];

  if (scannerUAs.some((s) => ua.includes(s))) {
    threatScore += 85;
    threatReasons.push(`Scanner siber berbahaya terdeteksi (${ua.slice(0, 30)})`);
    clientCategory = "Automated Scanner";
  } else if (scriptUAs.some((s) => ua.includes(s))) {
    threatScore += 35;
    threatReasons.push("Permintaan via automated script/tool non-browser");
    clientCategory = "Bot Crawler";
  } else if (crawlerUAs.some((s) => ua.includes(s))) {
    clientCategory = "Bot Crawler";
  }

  // 2. Vulnerability Probe / Sensitif Files
  const probePaths = [
    ".env",
    ".git",
    "wp-login",
    "wp-admin",
    "xmlrpc.php",
    "phpmyadmin",
    "phpinfo",
    "actuator",
    "eval-stdin",
    "etc/passwd",
    "win.ini",
  ];
  if (probePaths.some((p) => lowerUrl.includes(p))) {
    threatScore += 70;
    threatReasons.push(`Percobaan inspeksi berkas rahasia/sensitif (${lowerUrl.slice(0, 40)})`);
  }

  // 3. SQL Injection Payload check
  if (
    /union\s+select/i.test(lowerUrl) ||
    /(\%27)|(\')|(\-\-)|(\%23)/i.test(lowerUrl) ||
    /\b(or|and)\b\s+[\'\"]?\d+[\'\"]?\s*=\s*[\'\"]?\d+/i.test(lowerUrl) ||
    /\bwaitfor\s+delay\b/i.test(lowerUrl)
  ) {
    threatScore += 80;
    threatReasons.push("Pola injeksi SQL Injection (SQLi) ditemukan dalam parameter URL");
  }

  // 4. XSS Payload check
  if (
    /<script/i.test(lowerUrl) ||
    /javascript\s*:/i.test(lowerUrl) ||
    /onerror\s*=/i.test(lowerUrl) ||
    /onload\s*=/i.test(lowerUrl)
  ) {
    threatScore += 75;
    threatReasons.push("Payload Cross-Site Scripting (XSS) berbahaya terdeteksi");
  }

  // Threat level classification
  let threatLevel: SmartIpInfo["threatLevel"] = "Aman";
  if (threatScore >= 80) threatLevel = "Kritis";
  else if (threatScore >= 50) threatLevel = "Tinggi";
  else if (threatScore >= 25) threatLevel = "Sedang";
  else if (threatScore > 0) threatLevel = "Rendah";

  return {
    ip: cleanIp,
    isIpv6,
    isLocal,
    networkType,
    threatScore: Math.min(threatScore, 100),
    threatLevel,
    threatReasons,
    clientCategory,
  };
}
