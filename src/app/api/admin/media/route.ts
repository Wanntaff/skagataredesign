import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "@/lib/auth-server";
import { logAuditAction } from "@/lib/audit";
import fs from "fs";
import path from "path";
import os from "os";

export const dynamic = "force-dynamic";

const UPLOAD_DIR = path.join(process.cwd(), "public", "media", "uploads");
const TMP_MEDIA_FILE = path.join(os.tmpdir(), "skagata-media-store.json");

interface MediaRecord {
  id: string;
  filename: string;
  originalName: string;
  url: string;
  mimeType: string;
  size: number;
  width?: number | null;
  height?: number | null;
  category: string;
  alt?: string | null;
  usageContext?: string | null;
  createdAt: string;
}

function getPublicFileSize(publicUrl: string): number {
  try {
    const cleanRel = publicUrl.replace(/^\/+/, "");
    const absPath = path.join(process.cwd(), "public", cleanRel);
    return fs.statSync(absPath).size;
  } catch {
    return 0;
  }
}

const INITIAL_ASSETS: Omit<MediaRecord, "id" | "createdAt">[] = [
  {
    filename: "logo.webp",
    originalName: "Logo SMK Negeri 3 Yogyakarta.webp",
    url: "/media/school/logo.webp",
    mimeType: "image/webp",
    size: getPublicFileSize("/media/school/logo.webp"),
    category: "general",
    alt: "Logo Resmi SMK Negeri 3 Yogyakarta",
    usageContext: "Header, Footer, Dokumen Resmi",
  },
  {
    filename: "staff-331f777f37.webp",
    originalName: "Kepala Sekolah Widada.webp",
    url: "/media/school/staff-331f777f37.webp",
    mimeType: "image/webp",
    size: getPublicFileSize("/media/school/staff-331f777f37.webp"),
    category: "teacher",
    alt: "Kepala Sekolah Widada, S.Pd., M.Pd.",
    usageContext: "Sambutan Kepala Sekolah & Profil",
  },
  {
    filename: "gerbang.webp",
    originalName: "Gerbang Kampus STM 2 Jetis.webp",
    url: "/media/school/gerbang.webp",
    mimeType: "image/webp",
    size: getPublicFileSize("/media/school/gerbang.webp"),
    category: "facility",
    alt: "Gerbang Utama Kampus SMK Negeri 3 Yogyakarta",
    usageContext: "Profil Sejarah & Fasilitas",
  },
  {
    filename: "video-profil.webp",
    originalName: "Video Profil Sekolah Thumbnail.webp",
    url: "/media/school/video-profil.webp",
    mimeType: "image/webp",
    size: getPublicFileSize("/media/school/video-profil.webp"),
    category: "general",
    alt: "Thumbnail Video Profil Kampus SKAGATA",
    usageContext: "Beranda Utama & Video Profil",
  },
  {
    filename: "bp-cover.webp",
    originalName: "Studio Broadcasting Skagata TV.webp",
    url: "/media/school/bp-cover.webp",
    mimeType: "image/webp",
    size: getPublicFileSize("/media/school/bp-cover.webp"),
    category: "major",
    alt: "Studio Broadcasting & Perfilman",
    usageContext: "Program Keahlian BP",
  },
  {
    filename: "tjkt-cover.webp",
    originalName: "Lab Jaringan TKJT.webp",
    url: "/media/school/tjkt-cover.webp",
    mimeType: "image/webp",
    size: getPublicFileSize("/media/school/tjkt-cover.webp"),
    category: "major",
    alt: "Lab Jaringan Komputer & Telekomunikasi",
    usageContext: "Program Keahlian TJKT",
  },
];

let memoryMediaCache: MediaRecord[] | null = null;

function readFallbackMedia(): MediaRecord[] {
  if (memoryMediaCache) return memoryMediaCache;
  try {
    if (fs.existsSync(TMP_MEDIA_FILE)) {
      const parsed = JSON.parse(fs.readFileSync(TMP_MEDIA_FILE, "utf-8"));
      if (Array.isArray(parsed) && parsed.length > 0) {
        memoryMediaCache = parsed;
        return parsed;
      }
    }
  } catch {}

  const seeded: MediaRecord[] = INITIAL_ASSETS.map((a, idx) => ({
    ...a,
    id: `media-seed-${idx + 1}`,
    createdAt: new Date(0).toISOString(),
  }));
  writeFallbackMedia(seeded);
  return seeded;
}

function writeFallbackMedia(items: MediaRecord[]) {
  memoryMediaCache = items;
  try {
    fs.writeFileSync(TMP_MEDIA_FILE, JSON.stringify(items), "utf-8");
  } catch {}
}

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const category = searchParams.get("category");
    const search = searchParams.get("search");

    let items: MediaRecord[];
    try {
      let dbItems = await prisma.mediaItem.findMany({
        orderBy: { createdAt: "desc" },
      });

      if (dbItems.length === 0) {
        for (const asset of INITIAL_ASSETS.slice(0, 4)) {
          await prisma.mediaItem.create({ data: asset });
        }
        dbItems = await prisma.mediaItem.findMany({ orderBy: { createdAt: "desc" } });
      }
      items = dbItems.map((i) => ({ ...i, createdAt: i.createdAt.toISOString() }));
      writeFallbackMedia(items);
    } catch {
      items = readFallbackMedia();
    }

    let filtered = items;
    if (category && category !== "ALL") {
      filtered = filtered.filter((i) => i.category.toLowerCase() === category.toLowerCase());
    }
    if (search) {
      const q = search.toLowerCase();
      filtered = filtered.filter(
        (i) =>
          i.filename.toLowerCase().includes(q) ||
          i.originalName.toLowerCase().includes(q) ||
          (i.alt && i.alt.toLowerCase().includes(q)) ||
          (i.usageContext && i.usageContext.toLowerCase().includes(q))
      );
    }

    return NextResponse.json({
      status: "success",
      count: filtered.length,
      total: items.length,
      data: filtered,
    });
  } catch (error: any) {
    console.error("GET /api/admin/media error:", error);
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
    const formData = await req.formData();
    const file = formData.get("file") as File | null;
    const category = (formData.get("category") as string) || "general";
    const alt = (formData.get("alt") as string) || "";
    const usageContext = (formData.get("usageContext") as string) || "";

    if (!file) {
      return NextResponse.json(
        { status: "error", message: "File gambar tidak ditemukan dalam formulir." },
        { status: 400 }
      );
    }

    const validMimes = ["image/jpeg", "image/png", "image/webp", "image/gif", "image/svg+xml"];
    if (!validMimes.includes(file.type)) {
      return NextResponse.json(
        { status: "error", message: "Format file tidak didukung. Harap unggah WEBP, PNG, JPG, atau SVG." },
        { status: 400 }
      );
    }

    if (file.size > 5 * 1024 * 1024) {
      return NextResponse.json(
        { status: "error", message: "Ukuran file melebihi batas maksimum 5MB." },
        { status: 400 }
      );
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    const cleanOriginal = file.name.replace(/[^a-zA-Z0-9.-]/g, "_");
    const ext = path.extname(cleanOriginal) || ".webp";
    const uniqueName = `upload-${Date.now()}-${Math.random().toString(36).substring(2, 8)}${ext}`;

    let publicUrl = "";
    try {
      if (!fs.existsSync(UPLOAD_DIR)) {
        fs.mkdirSync(UPLOAD_DIR, { recursive: true });
      }
      fs.writeFileSync(path.join(UPLOAD_DIR, uniqueName), buffer);
      publicUrl = `/media/uploads/${uniqueName}`;
    } catch {
      // Read-only filesystem (Vercel): return portable base64 data URI
      publicUrl = `data:${file.type};base64,${buffer.toString("base64")}`;
    }

    let record: MediaRecord;
    try {
      const dbRec = await prisma.mediaItem.create({
        data: {
          filename: uniqueName,
          originalName: file.name,
          url: publicUrl,
          mimeType: file.type,
          size: file.size,
          category,
          alt: alt || file.name,
          usageContext: usageContext || null,
        },
      });
      record = { ...dbRec, createdAt: dbRec.createdAt.toISOString() };
    } catch {
      record = {
        id: `media-${Date.now()}`,
        filename: uniqueName,
        originalName: file.name,
        url: publicUrl,
        mimeType: file.type,
        size: file.size,
        category,
        alt: alt || file.name,
        usageContext: usageContext || null,
        createdAt: new Date().toISOString(),
      };
      const existing = readFallbackMedia();
      writeFallbackMedia([record, ...existing]);
    }

    await logAuditAction({
      actor: session.email,
      action: "MEDIA_UPLOAD",
      entity: "MEDIA",
      entityId: record.id,
      details: `Mengunggah media baru: ${record.originalName} (${Math.round(file.size / 1024)} KB)`,
      ip,
    });

    return NextResponse.json({
      status: "success",
      message: "Gambar berhasil diunggah.",
      data: record,
    });
  } catch (error: any) {
    console.error("POST /api/admin/media error:", error);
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
    const { id, alt, category, usageContext } = body;

    if (!id) {
      return NextResponse.json(
        { status: "error", message: "ID Media wajib disertakan." },
        { status: 400 }
      );
    }

    let updated: MediaRecord | null = null;
    try {
      const dbRec = await prisma.mediaItem.update({
        where: { id },
        data: {
          alt: alt !== undefined ? String(alt).trim() : undefined,
          category: category !== undefined ? String(category).trim() : undefined,
          usageContext: usageContext !== undefined ? String(usageContext).trim() : undefined,
        },
      });
      updated = { ...dbRec, createdAt: dbRec.createdAt.toISOString() };
    } catch {
      const existing = readFallbackMedia();
      const target = existing.find((i) => i.id === id);
      if (target) {
        updated = {
          ...target,
          ...(alt !== undefined ? { alt: String(alt).trim() } : {}),
          ...(category !== undefined ? { category: String(category).trim() } : {}),
          ...(usageContext !== undefined ? { usageContext: String(usageContext).trim() } : {}),
        };
        writeFallbackMedia(existing.map((i) => (i.id === id ? updated! : i)));
      }
    }

    if (!updated) {
      return NextResponse.json(
        { status: "error", message: "Media tidak ditemukan." },
        { status: 404 }
      );
    }

    await logAuditAction({
      actor: session.email,
      action: "UPDATE",
      entity: "MEDIA",
      entityId: id,
      details: `Memperbarui metadata media: ${updated.filename}`,
      ip,
    });

    return NextResponse.json({
      status: "success",
      message: "Metadata media berhasil diperbarui.",
      data: updated,
    });
  } catch (error: any) {
    console.error("PUT /api/admin/media error:", error);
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
        { status: "error", message: "ID Media wajib disertakan." },
        { status: 400 }
      );
    }

    let item: MediaRecord | null = null;
    try {
      const dbItem = await prisma.mediaItem.findUnique({ where: { id } });
      if (dbItem) {
        item = { ...dbItem, createdAt: dbItem.createdAt.toISOString() };
        if (dbItem.url.startsWith("/media/uploads/")) {
          const filePath = path.join(process.cwd(), "public", dbItem.url);
          if (fs.existsSync(filePath)) {
            try {
              fs.unlinkSync(filePath);
            } catch {}
          }
        }
        await prisma.mediaItem.delete({ where: { id } });
      }
    } catch {
      const existing = readFallbackMedia();
      item = existing.find((i) => i.id === id) || null;
      if (item) {
        writeFallbackMedia(existing.filter((i) => i.id !== id));
      }
    }

    if (!item) {
      return NextResponse.json(
        { status: "error", message: "File media tidak ditemukan." },
        { status: 404 }
      );
    }

    await logAuditAction({
      actor: session.email,
      action: "MEDIA_DELETE",
      entity: "MEDIA",
      entityId: id,
      details: `Menghapus media: ${item.originalName || item.filename}`,
      ip,
    });

    return NextResponse.json({
      status: "success",
      message: "Media berhasil dihapus.",
    });
  } catch (error: any) {
    console.error("DELETE /api/admin/media error:", error);
    return NextResponse.json(
      { status: "error", message: error.message },
      { status: 500 }
    );
  }
}
