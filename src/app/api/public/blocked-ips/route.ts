import { NextResponse } from "next/server";
import { getBlockedIps } from "@/lib/security";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const list = await getBlockedIps();
    const ips = list.map((b) => b.ip.trim());
    return NextResponse.json({
      status: "success",
      blockedIps: ips,
    });
  } catch (error) {
    return NextResponse.json({ status: "error", blockedIps: [] });
  }
}
