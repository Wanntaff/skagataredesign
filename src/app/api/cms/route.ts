import { NextResponse } from "next/server";
import { getServerSession } from "@/lib/auth-server";
import { logAuditAction } from "@/lib/audit";
import { getServerCMSData, saveServerCMSData } from "@/lib/server-cms";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const result = await getServerCMSData();
    return NextResponse.json(
      {
        status: "success",
        source: result.source,
        data: result.data,
        updatedAt: result.updatedAt,
      },
      {
        headers: {
          "Cache-Control": "no-store, no-cache, must-revalidate, proxy-revalidate",
          "Pragma": "no-cache",
          "Expires": "0",
        },
      }
    );
  } catch (error: any) {
    console.error("GET /api/cms error:", error);
    return NextResponse.json(
      { status: "error", message: error.message },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const cmsPayload = body.data || body;

    if (!cmsPayload || typeof cmsPayload !== "object") {
      return NextResponse.json(
        { status: "error", message: "Format payload CMS tidak valid." },
        { status: 400 }
      );
    }

    const { dbPersisted, updatedAt } = await saveServerCMSData(cmsPayload);

    // Audit action
    try {
      const session = await getServerSession();
      const ip =
        req.headers.get("x-forwarded-for")?.split(",")[0].trim() ||
        req.headers.get("x-real-ip") ||
        "127.0.0.1";
      await logAuditAction({
        actor: session?.email || "Admin CMS",
        action: "UPDATE",
        entity: "SYSTEM",
        details: "Pembaruan data snapshot CMS dan konten website",
        ip,
      });
    } catch {}

    return NextResponse.json({
      status: "success",
      dbPersisted,
      updatedAt,
      message: dbPersisted
        ? "Data CMS berhasil disimpan ke database produksi."
        : "Data CMS berhasil disimpan ke penyimpanan server.",
      timestamp: new Date().toISOString(),
    });
  } catch (error: any) {
    console.error("POST /api/cms error:", error);
    return NextResponse.json(
      { status: "error", message: error.message },
      { status: 500 }
    );
  }
}
