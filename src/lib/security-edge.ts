// Edge-safe cybersecurity module for Next.js Middleware (no fs / no prisma imports)

// Rate limiting sliding window tracker: Map<ip, timestamp[]>
const edgeRateLimitMap = new Map<string, number[]>();

// Fast in-memory Edge blocked IPs set (purely real dynamically blocked IPs)
const edgeBlockedIps = new Set<string>();

/**
 * Check if IP is in the Edge blacklist
 */
export function isEdgeBlocked(ip: string): boolean {
  if (!ip) return false;
  const cleanIp = ip.trim();
  if (cleanIp === "127.0.0.1" || cleanIp === "::1" || cleanIp === "localhost") {
    return false;
  }
  return edgeBlockedIps.has(cleanIp);
}

/**
 * Dynamically register an IP as blocked in edge runtime
 */
export function addEdgeBlockedIp(ip: string) {
  if (ip && ip !== "127.0.0.1" && ip !== "::1") {
    edgeBlockedIps.add(ip.trim());
  }
}

/**
 * Remove an IP from edge blacklist
 */
export function removeEdgeBlockedIp(ip: string) {
  if (ip) {
    edgeBlockedIps.delete(ip.trim());
  }
}

/**
 * Clear all blocked IPs from edge blacklist
 */
export function clearEdgeBlockedIps() {
  edgeBlockedIps.clear();
}

/**
 * Anti-DDoS Sliding Window Rate Limiter (Edge-safe)
 * Limits incoming requests to 60 requests per 10-second window per IP.
 */
export function checkEdgeRateLimit(ip: string): { allowed: boolean; remaining: number; retryAfter?: number } {
  const cleanIp = ip.trim();
  // Whitelist localhost
  if (cleanIp === "127.0.0.1" || cleanIp === "::1" || cleanIp === "localhost") {
    return { allowed: true, remaining: 999 };
  }

  const now = Date.now();
  const windowMs = 10_000; // 10 seconds
  const maxRequests = 60; // Max 60 requests per 10s window (sustained 6 req/s)

  const timestamps = edgeRateLimitMap.get(cleanIp) || [];
  const recent = timestamps.filter((t) => now - t < windowMs);
  recent.push(now);
  edgeRateLimitMap.set(cleanIp, recent);

  // Auto clean stale keys if map gets large
  if (edgeRateLimitMap.size > 2000) {
    edgeRateLimitMap.forEach((times, key) => {
      if (times.length === 0 || now - times[times.length - 1] > 60_000) {
        edgeRateLimitMap.delete(key);
      }
    });
  }

  if (recent.length > maxRequests) {
    return { allowed: false, remaining: 0, retryAfter: 30 };
  }

  return { allowed: true, remaining: maxRequests - recent.length };
}

/**
 * Cyber attack detection (SQLi, XSS, Path Traversal, Bot Scanner Probes) (Edge-safe)
 */
export function scanEdgeMaliciousPayload(
  url: string,
  userAgent: string = ""
): { isAttack: boolean; type?: string; detail?: string } {
  let decoded = "";
  try {
    decoded = decodeURIComponent(url).toLowerCase();
  } catch {
    decoded = url.toLowerCase();
  }

  // 1. SQL Injection patterns
  const sqliPatterns = [
    /\bunion\s+(all\s+)?select\b/i,
    /\bselect\b.*\bfrom\b.*(information_schema|pg_catalog|users|sqlite_master)/i,
    /(\%27)|(\')|(\-\-)|(\%23)|(#)/i,
    /(\b(or|and)\b\s+[\'\"]?\d+[\'\"]?\s*=\s*[\'\"]?\d+)/i,
    /\bwaitfor\s+delay\b/i,
    /\bbenchmark\s*\(/i,
    /\bsleep\s*\(\s*\d+\s*\)/i,
  ];
  for (const regex of sqliPatterns) {
    if (regex.test(decoded)) {
      return { isAttack: true, type: "SQL Injection", detail: `Pola injeksi terdeteksi: ${decoded.slice(0, 80)}` };
    }
  }

  // 2. Cross-Site Scripting (XSS)
  const xssPatterns = [
    /<script\b[^>]*>/i,
    /javascript\s*:/i,
    /onload\s*=/i,
    /onerror\s*=/i,
    /onclick\s*=/i,
    /<svg\b[^>]*onload/i,
    /<iframe\b[^>]*>/i,
  ];
  for (const regex of xssPatterns) {
    if (regex.test(decoded)) {
      return { isAttack: true, type: "Cross-Site Scripting (XSS)", detail: `Payload XSS terdeteksi: ${decoded.slice(0, 80)}` };
    }
  }

  // 3. Path Traversal & LFI
  if (
    decoded.includes("../") ||
    decoded.includes("..\\") ||
    decoded.includes("/etc/passwd") ||
    decoded.includes("win.ini")
  ) {
    return { isAttack: true, type: "Path Traversal (LFI)", detail: "Percobaan akses direktori ilegal" };
  }

  // 4. Vulnerability Scanner / Bot Probes
  const scannerPatterns = [
    /\/wp-(admin|login|content|includes)/i,
    /\/xmlrpc\.php/i,
    /\/\.env/i,
    /\/\.git/i,
    /\/phpmyadmin/i,
    /\/phpinfo/i,
    /\/cgi-bin/i,
    /\/actuator\//i,
    /\/eval-stdin/i,
  ];
  for (const regex of scannerPatterns) {
    if (regex.test(decoded)) {
      return { isAttack: true, type: "Bot Scanner Probe", detail: `Pemindaian file sensitif: ${decoded.slice(0, 50)}` };
    }
  }

  // 5. Malicious User-Agent
  const badAgents = [/sqlmap/i, /nikto/i, /nmap/i, /masscan/i, /zgrab/i, /gobuster/i, /dirbuster/i];
  for (const agent of badAgents) {
    if (agent.test(userAgent)) {
      return { isAttack: true, type: "Automated Attack Scanner", detail: `Tool scanner berbahaya: ${userAgent}` };
    }
  }

  return { isAttack: false };
}
