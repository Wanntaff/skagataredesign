import { NextRequest, NextResponse } from "next/server";
import { logVisitorRequest, isIpBlocked } from "@/lib/security";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  try {
    const forwardedFor = request.headers.get("x-forwarded-for");
    const realIp = request.headers.get("x-real-ip");
    const clientIp = (forwardedFor ? forwardedFor.split(",")[0].trim() : null) || realIp || "127.0.0.1";

    // If blocked, ignore
    if (isIpBlocked(clientIp)) {
      return NextResponse.json({ status: "blocked" }, { status: 403 });
    }

    const body = await request.json().catch(() => ({}));
    const userAgent = request.headers.get("user-agent") || "";
    const referer = request.headers.get("referer") || "";
    const path = body.path || "/";

    // Determine device and browser from user agent
    let device = "desktop";
    if (/mobile|android|iphone|ipad|phone/i.test(userAgent)) {
      device = "mobile";
    } else if (/tablet|ipad/i.test(userAgent)) {
      device = "tablet";
    }

    let browser = "Browser";
    if (/edg/i.test(userAgent)) browser = "Edge";
    else if (/chrome|crios/i.test(userAgent)) browser = "Chrome";
    else if (/firefox|fxios/i.test(userAgent)) browser = "Firefox";
    else if (/safari/i.test(userAgent)) browser = "Safari";
    else if (/bot|crawler|spider/i.test(userAgent)) browser = "Bot";

    await logVisitorRequest({
      ip: clientIp,
      path,
      userAgent,
      referer,
      device,
      browser,
    });

    return NextResponse.json({ status: "success" });
  } catch (error) {
    return NextResponse.json({ status: "ok" });
  }
}
