import { NextRequest, NextResponse } from "next/server";
import { verifyTokenEdge } from "@/lib/jwt-edge";
import { isEdgeBlocked, checkEdgeRateLimit, scanEdgeMaliciousPayload } from "@/lib/security-edge";
import { extractSmartIp, analyzeSmartIp } from "@/lib/ip-detector";

const COOKIE_NAME = "skagata_admin_token";

// Dynamic Edge cache for blocked IPs
let edgeBlockedIpsCache = new Set<string>();
let lastCacheFetchTime = 0;

async function isIpBlacklistedEdge(ip: string, requestUrl: string): Promise<boolean> {
  const cleanIp = ip.trim();

  // Fast check local edge set
  if (isEdgeBlocked(cleanIp) || edgeBlockedIpsCache.has(cleanIp)) {
    return true;
  }

  // Refresh cache if stale (>5 seconds)
  const now = Date.now();
  if (now - lastCacheFetchTime > 5000) {
    lastCacheFetchTime = now; // Lock immediately to prevent parallel recursive stampedes
    try {
      const endpoint = new URL("/api/public/blocked-ips", requestUrl);
      const res = await fetch(endpoint.toString(), {
        headers: { "x-internal-probe": "edge-mw" },
      });
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data.blockedIps)) {
          edgeBlockedIpsCache = new Set(data.blockedIps.map((s: string) => s.trim()));
        }
      }
    } catch {}
  }

  return edgeBlockedIpsCache.has(cleanIp);
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Bypass internal probes, static assets, media, and the blocked-ips endpoint itself to prevent recursive loops
  if (
    request.headers.get("x-internal-probe") === "edge-mw" ||
    pathname === "/api/public/blocked-ips" ||
    pathname.startsWith("/_next") ||
    pathname.startsWith("/media") ||
    pathname === "/favicon.ico"
  ) {
    return NextResponse.next();
  }

  // Extract client IP address smartly
  const clientIp = extractSmartIp(request.headers);
  const userAgent = request.headers.get("user-agent") || "";

  const token = request.cookies.get(COOKIE_NAME)?.value;
  const session = token ? await verifyTokenEdge(token) : null;
  const isAuthenticated = !!session;

  // Check IP Blacklist
  // Exception: Allow authenticated admin on /admin/visitors so they don't get locked out from unblocking
  const isEmergencyAdminAccess = isAuthenticated && (pathname.startsWith("/admin") || pathname.startsWith("/api/admin"));

  if (!isEmergencyAdminAccess && !pathname.startsWith("/_next") && !pathname.startsWith("/media")) {
    const isBlocked = await isIpBlacklistedEdge(clientIp, request.url);

    if (isBlocked) {
      // If API request, return JSON 403
      if (pathname.startsWith("/api")) {
        return new NextResponse(
          JSON.stringify({
            status: "error",
            code: "IP_BLOCKED",
            message: "Akses Anda telah ditutup oleh Sistem Keamanan Siber SMK Negeri 3 Yogyakarta.",
            ip: clientIp,
          }),
          {
            status: 403,
            headers: { "Content-Type": "application/json" },
          }
        );
      }

      // If page request, return a rich, high-security 403 HTML page
      const htmlBlockPage = `
<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Akses Ditolak – SKAGATA Security Shield</title>
  <style>
    body { margin:0; font-family: ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; background:#020617; color:#f8fafc; display:flex; align-items:center; justify-content:center; min-height:100vh; padding:1.5rem; box-sizing:border-box; }
    .card { max-width: 32rem; width:100%; background: #0f172a; border:1px solid #1e293b; border-radius: 1.5rem; padding: 2.25rem; text-align: center; box-shadow: 0 25px 50px -12px rgba(0,0,0,0.5); }
    .icon { width: 4.5rem; height: 4.5rem; background: rgba(225, 29, 72, 0.15); border: 2px solid rgba(225, 29, 72, 0.35); border-radius: 1.25rem; display: flex; align-items: center; justify-content: center; margin: 0 auto 1.5rem; color: #fb7185; }
    h1 { font-size: 1.35rem; font-weight: 800; margin: 0 0 0.5rem; color: #ffffff; letter-spacing: -0.025em; }
    p { font-size: 0.85rem; color: #94a3b8; line-height: 1.5; margin: 0 0 1.5rem; }
    .box { background: rgba(2, 6, 23, 0.7); border: 1px solid #1e293b; border-radius: 1rem; padding: 1rem; font-family: monospace; font-size: 0.75rem; text-align: left; margin-bottom: 1.5rem; }
    .box div { margin-bottom: 0.35rem; }
    .ip { color: #f43f5e; font-weight: bold; }
    .footer { font-size: 0.7rem; color: #64748b; font-family: monospace; }
  </style>
</head>
<body>
  <div class="card">
    <div class="icon">
      <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
    </div>
    <h1>AKSES DITOLAK: IP DIBLOKIR</h1>
    <p>Alamat IP Anda telah diblokir secara permanen oleh Administrator Keamanan Siber <strong>SMK Negeri 3 Yogyakarta (STM 2 Jetis)</strong> karena aktivitas mencurigakan atau pelanggaran kebijakan jaringan.</p>
    <div class="box">
      <div>Status: <span style="color:#fb7185; font-weight:bold;">403 FORBIDDEN</span></div>
      <div>Alamat IP Anda: <span class="ip">${clientIp}</span></div>
      <div>Waktu Blokir: <span>${new Date().toLocaleString("id-ID")}</span></div>
      <div>Sistem: <span>SKAGATA Enterprise Cyber Defense (WAF)</span></div>
    </div>
    <div class="footer">Jika Anda merasa ini adalah kekeliruan, silakan hubungi tim ICT SMKN 3 Yogyakarta di ict@skagata.sch.id.</div>
  </div>
</body>
</html>
      `;

      return new NextResponse(htmlBlockPage, {
        status: 403,
        headers: { "Content-Type": "text/html; charset=utf-8" },
      });
    }
  }

  // Anti-DDoS Sliding Window Rate Limiting (Ignore static assets)
  if (!pathname.startsWith("/_next") && !pathname.startsWith("/media")) {
    const rateCheck = checkEdgeRateLimit(clientIp);
    if (!rateCheck.allowed) {
      return new NextResponse(
        JSON.stringify({
          status: "error",
          code: "RATE_LIMITED",
          message: "Anti-DDoS Skagata: Terlalu banyak permintaan dalam waktu singkat. Silakan tunggu 30 detik.",
          retryAfter: rateCheck.retryAfter || 30,
        }),
        {
          status: 429,
          headers: {
            "Content-Type": "application/json",
            "Retry-After": String(rateCheck.retryAfter || 30),
          },
        }
      );
    }
  }

  // Cyber Threat Scanner (SQL Injection, XSS, Scanner Probes, Path Traversal)
  const attackScan = scanEdgeMaliciousPayload(request.url, userAgent);
  if (attackScan.isAttack) {
    return new NextResponse(
      JSON.stringify({
        status: "error",
        code: "CYBER_ATTACK_DEFENDED",
        message: `WAF Skagata: Serangan siber terdeteksi (${attackScan.type}). Akses ditolak.`,
        detail: attackScan.detail,
      }),
      {
        status: 403,
        headers: { "Content-Type": "application/json" },
      }
    );
  }

  // Admin login page redirection if already logged in
  if (pathname === "/admin/login") {
    if (isAuthenticated) {
      return NextResponse.redirect(new URL("/admin", request.url));
    }
    const response = NextResponse.next();
    applySecurityHeaders(response);
    return response;
  }

  // Protect /admin routes
  if (pathname.startsWith("/admin")) {
    if (!isAuthenticated) {
      const loginUrl = new URL("/admin/login", request.url);
      loginUrl.searchParams.set("redirect", pathname);
      return NextResponse.redirect(loginUrl);
    }
  }

  // Protect /api/admin routes
  if (pathname.startsWith("/api/admin")) {
    if (!isAuthenticated) {
      return NextResponse.json(
        { status: "error", message: "Akses ditolak: Diperlukan otentikasi administrator." },
        { status: 401 }
      );
    }
  }

  const response = NextResponse.next();
  applySecurityHeaders(response);
  return response;
}

function applySecurityHeaders(response: NextResponse) {
  response.headers.set("X-Frame-Options", "SAMEORIGIN");
  response.headers.set("X-Content-Type-Options", "nosniff");
  response.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  response.headers.set("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
  response.headers.set("X-XSS-Protection", "1; mode=block");

  if (process.env.NODE_ENV === "production") {
    response.headers.set(
      "Strict-Transport-Security",
      "max-age=31536000; includeSubDomains; preload"
    );
  }
}

export const config = {
  matcher: [
    "/admin/:path*",
    "/api/admin/:path*",
    "/((?!_next/static|_next/image|favicon.ico|media/).*)",
  ],
};
