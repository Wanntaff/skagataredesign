import fs from "fs";
import path from "path";
import os from "os";
import { prisma } from "@/lib/prisma";

export interface OrgNodeRecord {
  id: string;
  name: string;
  nip: string | null;
  position: string;
  department: string | null;
  level: number;
  order: number;
  photo: string | null;
  task: string | null;
  parentId: string | null;
  isActive: boolean;
  period: string | null;
  createdAt?: string;
}

export const DEFAULT_ORG_NODES: Omit<OrgNodeRecord, "id">[] = [
  {
    name: "Widada, S.Pd., M.Pd.",
    nip: "19680512 199403 1 008",
    position: "Kepala Sekolah",
    department: "Pucuk Pimpinan",
    level: 1,
    order: 1,
    photo: "/media/school/staff-331f777f37.webp",
    task: "Penanggung jawab utama seluruh kebijakan manajerial, edukasi, dan akuntabilitas SMK Negeri 3 Yogyakarta.",
    parentId: null,
    isActive: true,
    period: "2025/2026",
  },
  {
    name: "Drs. H. Sukardi",
    nip: "Komite Sekolah & Tokoh Industri",
    position: "Ketua Komite Sekolah",
    department: "Dewan Pertimbangan",
    level: 1,
    order: 2,
    photo: null,
    task: "Memberikan masukan, pertimbangan, dan pengawasan kemitraan masyarakat serta industri pendukung.",
    parentId: null,
    isActive: true,
    period: "2025/2026",
  },
  {
    name: "Drs. Agus Triyono, M.T.",
    nip: "19710315 199802 1 003",
    position: "Wakil Kepala Sekolah Bidang Kurikulum",
    department: "Manajemen Akademik",
    level: 2,
    order: 1,
    photo: null,
    task: "Pengembangan Kurikulum Merdeka Vokasi, Penjadwalan Pembelajaran, Uji Kompetensi Keahlian (UKK).",
    parentId: null,
    isActive: true,
    period: "2025/2026",
  },
  {
    name: "Budi Santosa, S.Pd., M.Eng.",
    nip: "19750820 200212 1 004",
    position: "Wakil Kepala Sekolah Bidang Kesiswaan & Ketarunaan",
    department: "Ketarunaan & Kesiswaan",
    level: 2,
    order: 2,
    photo: null,
    task: "Pembinaan karakter Taruna Skagata, tata tertib kedisiplinan, OSIS, dan 25+ ekstrakurikuler unggulan.",
    parentId: null,
    isActive: true,
    period: "2025/2026",
  },
  {
    name: "Rina Wijayanti, S.Pd., M.Hum.",
    nip: "19800412 200604 2 015",
    position: "Wakil Kepala Sekolah Bidang Humas & Hubin",
    department: "Kemitraan Industri & BKK",
    level: 2,
    order: 3,
    photo: null,
    task: "Kerja sama mitra DUDIKA nasional/internasional, Prakerin, Penyaluran Kerja Jepang, dan Skagata TV.",
    parentId: null,
    isActive: true,
    period: "2025/2026",
  },
  {
    name: "Heri Purwanto, S.T.",
    nip: "19780918 200501 1 009",
    position: "Wakil Kepala Sekolah Bidang Sarana & Prasarana",
    department: "Sarana & Prasarana",
    level: 2,
    order: 4,
    photo: null,
    task: "Modernisasi bengkel mesin CNC, lab fiber optik, keselamatan kerja (K3), dan pemeliharaan gedung kampus Jetis.",
    parentId: null,
    isActive: true,
    period: "2025/2026",
  },
  {
    name: "Siti Rahmawati, S.AP.",
    nip: "19821105 200801 2 007",
    position: "Kepala Sub Bagian Tata Usaha (KTU)",
    department: "Tata Usaha & Administrasi",
    level: 2,
    order: 5,
    photo: null,
    task: "Pengelolaan administrasi kepegawaian, surat-menyurat dinas, keuangan sekolah, dan kearsipan.",
    parentId: null,
    isActive: true,
    period: "2025/2026",
  },
  {
    name: "Ketua Program Keahlian Penyiaran & Perfilman (BP)",
    nip: "Guru Pengampu BP",
    position: "Kepala Program Keahlian BP",
    department: "Broadcasting & Perfilman",
    level: 3,
    order: 1,
    photo: null,
    task: "Koordinator kurikulum penyiaran, produksi film, studio Skagata TV, dan kemitraan TVRI/Jogja TV.",
    parentId: null,
    isActive: true,
    period: "2025/2026",
  },
  {
    name: "Ketua Program Keahlian TJKT",
    nip: "Guru Pengampu TJKT",
    position: "Kepala Program Keahlian TJKT",
    department: "Teknik Jaringan Komputer & Telko",
    level: 3,
    order: 2,
    photo: null,
    task: "Koordinator Cisco Academy, MikroTik Academy, dan fiber optic training center Telkom.",
    parentId: null,
    isActive: true,
    period: "2025/2026",
  },
  {
    name: "Ketua Program Keahlian DPIB & TKP",
    nip: "Guru Pengampu Konstruksi",
    position: "Kepala Program Keahlian DPIB & Konstruksi",
    department: "Desain Pemodelan & Bangunan",
    level: 3,
    order: 3,
    photo: null,
    task: "Koordinator BIM (Building Information Modeling) dan kemitraan PT Adhi Karya / PP.",
    parentId: null,
    isActive: true,
    period: "2025/2026",
  },
  {
    name: "Ketua Program Keahlian Ketenagalistrikan & Elektronika",
    nip: "Guru Pengampu Listrik & Elektro",
    position: "Kepala Program Keahlian TITL & TE",
    department: "Teknik Elektro & Ketenagalistrikan",
    level: 3,
    order: 4,
    photo: null,
    task: "Koordinator otomasi industri PLC, instalasi tenaga listrik Schneider, dan panel surya.",
    parentId: null,
    isActive: true,
    period: "2025/2026",
  },
  {
    name: "Ketua Program Keahlian Otomotif & Pemesinan",
    nip: "Guru Pengampu Otomotif & Mesin",
    position: "Kepala Program Keahlian TKRO & Mesin",
    department: "Otomotif & Teknik Mesin",
    level: 3,
    order: 5,
    photo: null,
    task: "Koordinator Kelas Industri Daihatsu/Toyota dan standarisasi bengkel CNC Machining Center.",
    parentId: null,
    isActive: true,
    period: "2025/2026",
  },
  {
    name: "Koordinator Bursa Kerja Khusus (BKK)",
    nip: "Tim Khusus BKK",
    position: "Koordinator BKK & Kemitraan Karir",
    department: "Unit Layanan Karir",
    level: 4,
    order: 1,
    photo: null,
    task: "Penyelenggaraan rekrutmen kerja industri langsung di kampus dan seleksi magang luar negeri.",
    parentId: null,
    isActive: true,
    period: "2025/2026",
  },
  {
    name: "Koordinator Perpustakaan 'Widura'",
    nip: "Pustakawan Ahli",
    position: "Kepala Perpustakaan Digital",
    department: "Unit Perpustakaan",
    level: 4,
    order: 2,
    photo: null,
    task: "Pengembangan e-library, literasi taruna, dan repositori karya ilmiah guru/siswa.",
    parentId: null,
    isActive: true,
    period: "2025/2026",
  },
  {
    name: "Komandan Batalyon Ketarunaan",
    nip: "Instruktur Taruna",
    position: "Koordinator Satuan Pembina Taruna",
    department: "Unit Ketarunaan",
    level: 4,
    order: 3,
    photo: null,
    task: "Penegakan kedisiplinan apel pagi, PBB, defile, dan ketahanan fisik mental peserta didik.",
    parentId: null,
    isActive: true,
    period: "2025/2026",
  },
];

const LOCAL_DATA_DIR = path.join(process.cwd(), "data");
const LOCAL_ORG_FILE = path.join(LOCAL_DATA_DIR, "organization-store.json");
const TMP_ORG_FILE = path.join(os.tmpdir(), "skagata-organization-store.json");

let memoryOrgCache: OrgNodeRecord[] | null = null;

function buildSeededNodes(): OrgNodeRecord[] {
  return DEFAULT_ORG_NODES.map((node, index) => ({
    ...node,
    id: `org-seed-${index + 1}`,
    createdAt: new Date(0).toISOString(),
  }));
}

function readFallbackNodes(): OrgNodeRecord[] {
  if (memoryOrgCache && memoryOrgCache.length > 0) return memoryOrgCache;

  const files = process.env.VERCEL ? [TMP_ORG_FILE, LOCAL_ORG_FILE] : [LOCAL_ORG_FILE, TMP_ORG_FILE];
  for (const filePath of files) {
    try {
      if (fs.existsSync(filePath)) {
        const parsed = JSON.parse(fs.readFileSync(filePath, "utf-8"));
        if (Array.isArray(parsed) && parsed.length > 0) {
          memoryOrgCache = parsed;
          return parsed;
        }
      }
    } catch {}
  }

  const seeded = buildSeededNodes();
  saveFallbackNodes(seeded);
  return seeded;
}

function saveFallbackNodes(nodes: OrgNodeRecord[]) {
  memoryOrgCache = nodes;
  const serialized = JSON.stringify(nodes, null, 2);
  try {
    fs.writeFileSync(TMP_ORG_FILE, serialized, "utf-8");
  } catch {}
  if (!process.env.VERCEL) {
    try {
      if (!fs.existsSync(LOCAL_DATA_DIR)) {
        fs.mkdirSync(LOCAL_DATA_DIR, { recursive: true });
      }
      fs.writeFileSync(LOCAL_ORG_FILE, serialized, "utf-8");
    } catch {}
  }
}

function sortNodes(nodes: OrgNodeRecord[]): OrgNodeRecord[] {
  return [...nodes].sort((a, b) => a.level - b.level || a.order - b.order);
}

export async function getOrgNodes(activeOnly = false): Promise<OrgNodeRecord[]> {
  try {
    let nodes = await prisma.organizationNode.findMany({
      where: activeOnly ? { isActive: true } : undefined,
      orderBy: [{ level: "asc" }, { order: "asc" }, { createdAt: "asc" }],
    });

    if (nodes.length === 0 && !activeOnly) {
      for (const item of DEFAULT_ORG_NODES) {
        await prisma.organizationNode.create({ data: item });
      }
      nodes = await prisma.organizationNode.findMany({
        orderBy: [{ level: "asc" }, { order: "asc" }],
      });
    } else if (nodes.length === 0 && activeOnly) {
      const total = await prisma.organizationNode.count();
      if (total === 0) {
        for (const item of DEFAULT_ORG_NODES) {
          await prisma.organizationNode.create({ data: item });
        }
        nodes = await prisma.organizationNode.findMany({
          where: { isActive: true },
          orderBy: [{ level: "asc" }, { order: "asc" }],
        });
      }
    }

    const mapped = nodes.map((n) => ({
      ...n,
      createdAt: n.createdAt?.toISOString(),
    }));
    if (!activeOnly) saveFallbackNodes(mapped);
    return mapped;
  } catch {
    const fallback = readFallbackNodes();
    return sortNodes(activeOnly ? fallback.filter((n) => n.isActive) : fallback);
  }
}

export async function createOrgNode(input: Omit<OrgNodeRecord, "id" | "createdAt">): Promise<OrgNodeRecord> {
  try {
    const created = await prisma.organizationNode.create({
      data: {
        name: input.name,
        nip: input.nip,
        position: input.position,
        department: input.department,
        level: input.level,
        order: input.order,
        photo: input.photo,
        task: input.task,
        parentId: input.parentId,
        isActive: input.isActive,
        period: input.period,
      },
    });
    const record: OrgNodeRecord = { ...created, createdAt: created.createdAt.toISOString() };
    const existing = readFallbackNodes();
    saveFallbackNodes(sortNodes([...existing, record]));
    return record;
  } catch {
    const record: OrgNodeRecord = {
      ...input,
      id: `org-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      createdAt: new Date().toISOString(),
    };
    const existing = readFallbackNodes();
    saveFallbackNodes(sortNodes([...existing, record]));
    return record;
  }
}

export async function updateOrgNode(
  id: string,
  patch: Partial<Omit<OrgNodeRecord, "id" | "createdAt">>
): Promise<OrgNodeRecord | null> {
  try {
    const updated = await prisma.organizationNode.update({
      where: { id },
      data: patch,
    });
    const record: OrgNodeRecord = { ...updated, createdAt: updated.createdAt.toISOString() };
    const existing = readFallbackNodes();
    saveFallbackNodes(sortNodes(existing.map((n) => (n.id === id ? record : n))));
    return record;
  } catch {
    const existing = readFallbackNodes();
    const target = existing.find((n) => n.id === id);
    if (!target) return null;
    const updated: OrgNodeRecord = { ...target, ...patch };
    saveFallbackNodes(sortNodes(existing.map((n) => (n.id === id ? updated : n))));
    return updated;
  }
}

export async function deleteOrgNode(id: string): Promise<OrgNodeRecord | null> {
  const existing = readFallbackNodes();
  const target = existing.find((n) => n.id === id) || null;
  saveFallbackNodes(existing.filter((n) => n.id !== id));

  try {
    const dbDeleted = await prisma.organizationNode.delete({ where: { id } });
    return { ...dbDeleted, createdAt: dbDeleted.createdAt.toISOString() };
  } catch {
    return target;
  }
}
