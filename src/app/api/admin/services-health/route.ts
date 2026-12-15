import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "@/lib/auth-server";

export const dynamic = "force-dynamic";

interface HealthTarget {
  id: string;
  url: string;
}

function isAllowedExternalUrl(rawUrl: string): URL | null {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      return null;
    }
    const host = parsed.hostname.toLowerCase();
    if (
      host === "localhost" ||
      host === "127.0.0.1" ||
      host === "0.0.0.0" ||
      host === "::1" ||
      host.startsWith("10.") ||
      host.startsWith("192.168.") ||
      host.startsWith("169.254.") ||
      /^172\.(1[6-9]|2\d|3[01])\./.test(host)
    ) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

async function probeService(target: HealthTarget) {
  const safeUrl = isAllowedExternalUrl(target.url);
  if (!safeUrl) {
    return {
      id: target.id,
      ok: false,
      statusCode: 0,
      latencyMs: 0,
      label: "URL tidak valid",
    };
  }

  const startedAt = performance.now();
  try {
    let res = await fetch(safeUrl.toString(), {
      method: "HEAD",
      redirect: "follow",
      cache: "no-store",
      signal: AbortSignal.timeout(4500),
    });

    if (res.status === 405 || res.status === 501) {
      res = await fetch(safeUrl.toString(), {
        method: "GET",
        redirect: "follow",
        cache: "no-store",
        signal: AbortSignal.timeout(4500),
      });
    }

    const latencyMs = Math.max(1, Math.round(performance.now() - startedAt));
    return {
      id: target.id,
      ok: res.ok,
      statusCode: res.status,
      latencyMs,
      label: `${res.status} ${res.ok ? "OK" : res.statusText || "Resp"} • ${latencyMs}ms`,
    };
  } catch {
    const latencyMs = Math.max(1, Math.round(performance.now() - startedAt));
    return {
      id: target.id,
      ok: false,
      statusCode: 0,
      latencyMs,
      label: `Tidak terjangkau • ${latencyMs}ms`,
    };
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession();
    if (!session) {
      return NextResponse.json(
        { status: "error", message: "Akses tidak diizinkan." },
        { status: 401 }
      );
    }

    const body = await req.json().catch(() => ({}));
    const items: HealthTarget[] = Array.isArray(body?.items)
      ? body.items
          .filter((item: any) => item && typeof item.id === "string" && typeof item.url === "string")
          .slice(0, 20)
      : [];

    const results = await Promise.all(items.map((item) => probeService(item)));

    return NextResponse.json({
      status: "success",
      results,
      checkedAt: new Date().toISOString(),
    });
  } catch (error: any) {
    console.error("POST /api/admin/services-health error:", error);
    return NextResponse.json(
      { status: "error", message: error.message || "Gagal menguji konektivitas layanan." },
      { status: 500 }
    );
  }
}
