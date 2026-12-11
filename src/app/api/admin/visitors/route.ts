import { NextRequest, NextResponse } from "next/server";
import {
  getVisitorRecords,
  blockIp,
  unblockIp,
  unblockAllIps,
  clearAllVisitorLogs,
  deleteVisitorRecord,
} from "@/lib/security";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const filter = (searchParams.get("filter") as any) || "all";
    const query = searchParams.get("query") || "";

    const data = await getVisitorRecords(filter, query);
    return NextResponse.json({
      status: "success",
      data,
    });
  } catch (error: any) {
    console.error("GET /api/admin/visitors error:", error);
    return NextResponse.json(
      { status: "error", message: "Gagal mengambil data log pengunjung." },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { action, ip, reason } = body;

    if (action === "unblock_all") {
      await unblockAllIps();
      return NextResponse.json({
        status: "success",
        message: "Seluruh riwayat blokir IP telah dibuka dan dibersihkan dari database.",
      });
    }

    if (!ip) {
      return NextResponse.json(
        { status: "error", message: "Alamat IP wajib disertakan." },
        { status: 400 }
      );
    }

    if (action === "block") {
      await blockIp(ip, reason || "Ditendang dan diblokir secara manual oleh admin", "Admin Dashboard");
      return NextResponse.json({
        status: "success",
        message: `IP ${ip} berhasil ditendang dan diblokir dari seluruh akses website.`,
      });
    }

    if (action === "unblock") {
      await unblockIp(ip);
      return NextResponse.json({
        status: "success",
        message: `IP ${ip} berhasil dipulihkan (unblock).`,
      });
    }

    return NextResponse.json(
      { status: "error", message: "Aksi tidak dikenali." },
      { status: 400 }
    );
  } catch (error: any) {
    console.error("POST /api/admin/visitors error:", error);
    return NextResponse.json(
      { status: "error", message: "Gagal memproses aksi IP." },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const body = await request.json().catch(() => ({}));
    const { action, id } = body;

    if (action === "clear_all") {
      await clearAllVisitorLogs();
      return NextResponse.json({
        status: "success",
        message: "Seluruh riwayat pengunjung dan log lalu lintas berhasil dibersihkan.",
      });
    }

    if (action === "delete_one" && id) {
      await deleteVisitorRecord(id);
      return NextResponse.json({
        status: "success",
        message: "Catatan pengunjung berhasil dihapus.",
      });
    }

    // Default to clear all if no specific id
    await clearAllVisitorLogs();
    return NextResponse.json({
      status: "success",
      message: "Seluruh riwayat pengunjung berhasil dibersihkan.",
    });
  } catch (error: any) {
    console.error("DELETE /api/admin/visitors error:", error);
    return NextResponse.json(
      { status: "error", message: "Gagal menghapus riwayat pengunjung." },
      { status: 500 }
    );
  }
}
