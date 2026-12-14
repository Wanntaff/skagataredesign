import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "@/lib/auth-server";
import { logAuditAction } from "@/lib/audit";
import {
  getOrgNodes,
  createOrgNode,
  updateOrgNode,
  deleteOrgNode,
} from "@/lib/organization-store";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const nodes = await getOrgNodes(false);

    return NextResponse.json({
      status: "success",
      count: nodes.length,
      data: nodes,
    });
  } catch (error: any) {
    console.error("GET /api/admin/organization error:", error);
    return NextResponse.json(
      { status: "error", message: error.message },
      { status: 500 }
    );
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

    const ip = req.headers.get("x-forwarded-for")?.split(",")[0].trim() || req.headers.get("x-real-ip") || "127.0.0.1";
    const body = await req.json();

    const { name, nip, position, department, level, order, photo, task, parentId, isActive, period } = body;

    if (!name || !position) {
      return NextResponse.json(
        { status: "error", message: "Nama dan Jabatan wajib diisi." },
        { status: 400 }
      );
    }

    const newNode = await createOrgNode({
      name: String(name).trim(),
      nip: nip ? String(nip).trim() : null,
      position: String(position).trim(),
      department: department ? String(department).trim() : null,
      level: Number(level) || 1,
      order: Number(order) || 0,
      photo: photo ? String(photo).trim() : null,
      task: task ? String(task).trim() : null,
      parentId: parentId || null,
      isActive: isActive !== false,
      period: period || "2025/2026",
    });

    await logAuditAction({
      actor: session.email,
      action: "CREATE",
      entity: "ORG_NODE",
      entityId: newNode.id,
      details: `Menambahkan posisi ${newNode.position}: ${newNode.name}`,
      ip,
    });

    return NextResponse.json({
      status: "success",
      data: newNode,
      message: "Data struktur organisasi berhasil ditambahkan.",
    });
  } catch (error: any) {
    console.error("POST /api/admin/organization error:", error);
    return NextResponse.json(
      { status: "error", message: error.message },
      { status: 500 }
    );
  }
}

export async function PUT(req: NextRequest) {
  try {
    const session = await getServerSession();
    if (!session) {
      return NextResponse.json(
        { status: "error", message: "Akses tidak diizinkan." },
        { status: 401 }
      );
    }

    const ip = req.headers.get("x-forwarded-for")?.split(",")[0].trim() || req.headers.get("x-real-ip") || "127.0.0.1";
    const body = await req.json();
    const { id, name, nip, position, department, level, order, photo, task, parentId, isActive, period } = body;

    if (!id) {
      return NextResponse.json(
        { status: "error", message: "ID Node organisasi wajib disertakan." },
        { status: 400 }
      );
    }

    const updated = await updateOrgNode(id, {
      ...(name !== undefined ? { name: String(name).trim() } : {}),
      ...(nip !== undefined ? { nip: nip ? String(nip).trim() : null } : {}),
      ...(position !== undefined ? { position: String(position).trim() } : {}),
      ...(department !== undefined ? { department: department ? String(department).trim() : null } : {}),
      ...(level !== undefined ? { level: Number(level) } : {}),
      ...(order !== undefined ? { order: Number(order) } : {}),
      ...(photo !== undefined ? { photo: photo ? String(photo).trim() : null } : {}),
      ...(task !== undefined ? { task: task ? String(task).trim() : null } : {}),
      ...(parentId !== undefined ? { parentId: parentId || null } : {}),
      ...(isActive !== undefined ? { isActive: Boolean(isActive) } : {}),
      ...(period !== undefined ? { period: String(period) } : {}),
    });

    if (!updated) {
      return NextResponse.json(
        { status: "error", message: "Node organisasi tidak ditemukan." },
        { status: 404 }
      );
    }

    await logAuditAction({
      actor: session.email,
      action: "UPDATE",
      entity: "ORG_NODE",
      entityId: updated.id,
      details: `Memperbarui posisi ${updated.position}: ${updated.name}`,
      ip,
    });

    return NextResponse.json({
      status: "success",
      data: updated,
      message: "Data struktur organisasi berhasil diperbarui.",
    });
  } catch (error: any) {
    console.error("PUT /api/admin/organization error:", error);
    return NextResponse.json(
      { status: "error", message: error.message },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const session = await getServerSession();
    if (!session) {
      return NextResponse.json(
        { status: "error", message: "Akses tidak diizinkan." },
        { status: 401 }
      );
    }

    const ip = req.headers.get("x-forwarded-for")?.split(",")[0].trim() || req.headers.get("x-real-ip") || "127.0.0.1";
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json(
        { status: "error", message: "ID Node organisasi wajib disertakan." },
        { status: 400 }
      );
    }

    const existing = await deleteOrgNode(id);

    await logAuditAction({
      actor: session.email,
      action: "DELETE",
      entity: "ORG_NODE",
      entityId: id,
      details: `Menghapus posisi ${existing?.position || id} (${existing?.name || ""})`,
      ip,
    });

    return NextResponse.json({
      status: "success",
      message: "Data struktur organisasi berhasil dihapus.",
    });
  } catch (error: any) {
    console.error("DELETE /api/admin/organization error:", error);
    return NextResponse.json(
      { status: "error", message: error.message },
      { status: 500 }
    );
  }
}
